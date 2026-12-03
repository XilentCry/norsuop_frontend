import { useState, useTransition, useMemo, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router";
import { Download, Inbox, FileText, Eye, Pencil, Trash2, Upload, Mail, LoaderCircle } from "lucide-react";
import { ApiError } from "../../api/client";
import { useStaffRequests } from "./queries";
import { useDeleteStaffRequest } from "./mutations";
import { useCurrentUser } from "../auth/queries";
import type { StaffFilters, StaffRequest } from "./api";
import { createOrderOfPaymentImport, downloadStaffRequestExport, exportStaffRequests, getOrderOfPaymentImport, getStaffRequestExport, type OrderOfPaymentImportBatch, type OrderOfPaymentImportResult } from "./api";
import { formatEmail } from "../assessments/api";
import { ImportPreviewDialog } from "./ImportPreviewDialog";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import RequestTable, { type SortOptionDef, type StatusOption } from "@/components/ui/request-table";
import { Skeleton } from "@/components/ui/skeleton";
import { DeleteConfirmation } from "@/components/ui/delete-confirmation";
import { BulkEmailModal } from "./BulkEmailModal";
import { useToast } from "@/hooks/use-toast";

const currencyFormatter = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatPayorName(req: {
  firstname_or_office: string;
  middlename_or_project?: string | null;
  lastname_or_agency: string;
}) {
  return [
    req.firstname_or_office,
    req.middlename_or_project,
    req.lastname_or_agency,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();
}

function formatDate(dateStr?: string) {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

const statusOptions: StatusOption[] = [
  { value: "unprocessed", label: "Unprocessed" },
  { value: "pending", label: "Pending" },
  { value: "processed", label: "Processed" },
  { value: "paid", label: "Paid" },
  { value: "cancelled", label: "Cancelled" },
];

const sortOptions: SortOptionDef[] = [
  { label: "Newest", sort: "created_at", direction: "desc" },
  { label: "Oldest", sort: "created_at", direction: "asc" },
  { label: "Reference A–Z", sort: "reference_number", direction: "asc" },
  { label: "Reference Z–A", sort: "reference_number", direction: "desc" },
  { label: "Amount High–Low", sort: "amount", direction: "desc" },
  { label: "Amount Low–High", sort: "amount", direction: "asc" },
];

export function StaffRequestsPage() {
  const { success, error: toastError } = useToast();
  const [, startTransition] = useTransition();

  // Filters state
  const [searchInput, setSearchInput] = useState("");
  const [statusInput, setStatusInput] = useState("");
  const [studentFilterInput, setStudentFilterInput] = useState("");
  const [dateFromInput, setDateFromInput] = useState("");
  const [dateToInput, setDateToInput] = useState("");

  const [activeFilters, setActiveFilters] = useState<StaffFilters>({
    page: 1,
    per_page: 10,
    search: "",
    status: "",
    student_filter: "",
    date_from: "",
    date_to: "",
    sort: "created_at",
    direction: "desc",
  });

  const query = useStaffRequests(activeFilters);
  const { data: authData } = useCurrentUser();
  const role = authData?.data?.role;
  const canImport = role === "staff" || role === "admin";
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const isAdmin = role === "admin";

  const deleteMutation = useDeleteStaffRequest();
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; ref: string } | null>(null);
  const [cleanCsv, setCleanCsv] = useState<File | null>(null);
  const [responsesCsv, setResponsesCsv] = useState<File | null>(null);
  const [importStage, setImportStage] = useState<"idle" | "previewing" | "previewed" | "importing">("idle");
  const [previewResult, setPreviewResult] = useState<OrderOfPaymentImportResult | null>(null);
  const [importBatch, setImportBatch] = useState<OrderOfPaymentImportBatch | null>(null);
  const pollingRef = useRef<number | null>(null);
  const [selectedReferences, setSelectedReferences] = useState<Set<string>>(new Set());
  const [exporting, setExporting] = useState(false);
  const exportPollingRef = useRef<number | null>(null);

  const handleDeleteClick = (id: number, referenceNumber: string) => {
    setDeleteTarget({ id, ref: referenceNumber });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        success(`Request ${deleteTarget.ref} deleted successfully`);
      },
      onError: (err) => {
        toastError(err instanceof Error ? err.message : "Failed to delete request");
      },
    });
  };

  const handleOpenEmailModal = () => {
    setIsEmailModalOpen(true);
  };

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(() => {
      setActiveFilters((prev) => ({
        ...prev,
        page: 1,
        search: searchInput.trim(),
        status: statusInput,
        student_filter: studentFilterInput as "student" | "non-student" | "",
        date_from: dateFromInput,
        date_to: dateToInput,
      }));
    });
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setStatusInput("");
    setStudentFilterInput("");
    setDateFromInput("");
    setDateToInput("");
    startTransition(() => {
      setActiveFilters({
        page: 1,
        per_page: 10,
        search: "",
        status: "",
        date_from: "",
        date_to: "",
        sort: "created_at",
        direction: "desc",
      });
    });
  };

  const handleReload = () => {
    query.refetch();
  };

  const resetImportState = useCallback(() => {
    if (importBatch && !["completed", "failed", "cancelled"].includes(importBatch.status)) return;
    if (pollingRef.current) window.clearTimeout(pollingRef.current);
    pollingRef.current = null;
    setCleanCsv(null);
    setResponsesCsv(null);
    setPreviewResult(null);
    setSelectedReferences(new Set());
    setImportBatch(null);
    setImportStage("idle");
  }, [importBatch]);

  useEffect(() => {
    if (!importBatch || ["completed", "failed", "cancelled"].includes(importBatch.status)) return;
    const poll = async () => {
      try {
        const response = await getOrderOfPaymentImport(importBatch.id);
        setImportBatch(response.data);
        pollingRef.current = window.setTimeout(poll, 2000);
      } catch (error) {
        toastError(error instanceof Error ? error.message : "Unable to check import status");
        pollingRef.current = window.setTimeout(poll, 5000);
      }
    };
    pollingRef.current = window.setTimeout(poll, 1000);
    return () => { if (pollingRef.current) window.clearTimeout(pollingRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [importBatch?.id, importBatch?.status, toastError]);

  useEffect(() => {
    if (!importBatch) return;
    if (importBatch.status === "completed" && importBatch.result) {
      if (importBatch.operation === "preview") {
        setPreviewResult(importBatch.result);
        setSelectedReferences(new Set(importBatch.result.details.filter((detail) => detail.selectable && detail.reference_number).map((detail) => detail.reference_number!)));
        setImportStage("previewed");
      } else {
        success(`Import complete: ${importBatch.imported ?? 0} imported, ${importBatch.updated ?? 0} updated, ${importBatch.skipped ?? 0} skipped.`);
        resetImportState();
        setIsImportDialogOpen(false);
        void query.refetch();
      }
    } else if (importBatch.status === "failed" || importBatch.status === "cancelled") {
      toastError(importBatch.error ?? importBatch.error_message ?? `Import ${importBatch.status}`);
      setImportStage(importBatch.operation === "preview" ? "idle" : "previewed");
    }
  }, [importBatch, success, toastError, resetImportState, query]);

  const handlePreview = async () => {
    if (!cleanCsv) return;
    setImportStage("previewing");
    try {
      const result = await createOrderOfPaymentImport(cleanCsv, responsesCsv ?? undefined, "preview");
      setImportBatch(result.data);
    } catch (error) {
      toastError(error instanceof Error ? error.message : "Preview failed");
      setImportStage("idle");
    }
  };

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const result = await exportStaffRequests(activeFilters);
      const poll = async () => {
        try {
          const status = (await getStaffRequestExport(result.data.id)).data;
          if (status.status === "completed") {
            const blob = await downloadStaffRequestExport(result.data.id);
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = status.file_name ?? "staff-requests.xlsx";
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            URL.revokeObjectURL(url);
            setExporting(false);
            success("Staff requests exported successfully.");
            return;
          }
          if (status.status === "failed") {
            setExporting(false);
            toastError(status.error ?? "Export failed");
            return;
          }
          exportPollingRef.current = window.setTimeout(() => void poll(), 2000);
        } catch (error) {
          setExporting(false);
          toastError(error instanceof Error ? error.message : "Unable to check export status");
        }
      };
      exportPollingRef.current = window.setTimeout(() => void poll(), 1000);
    } catch (error) {
      setExporting(false);
      toastError(error instanceof Error ? error.message : "Export failed");
    }
  };

  useEffect(() => () => {
    if (exportPollingRef.current) window.clearTimeout(exportPollingRef.current);
  }, []);

  const handleImport = async () => {
    if (!cleanCsv || !previewResult || selectedReferences.size === 0) return;
    setImportStage("importing");
    try {
      const result = await createOrderOfPaymentImport(cleanCsv, responsesCsv ?? undefined, "commit", [...selectedReferences]);
      setImportBatch(result.data);
    } catch (error) {
      toastError(error instanceof Error ? error.message : "Import failed");
      setImportStage("previewed");
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
  };

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleApplyFilters(e);
  };

  const setPage = (pageNumber: number) => {
    startTransition(() => {
      setActiveFilters((prev) => ({ ...prev, page: pageNumber }));
    });
  };

  const handleSortChange = (newSort: string, newDirection: "asc" | "desc") => {
    startTransition(() => {
      setActiveFilters((prev) => ({ ...prev, sort: newSort, direction: newDirection, page: 1 }));
    });
  };

  const columns = useMemo(() => [
    {
      header: "Reference #",
      sortable: "reference_number",
      width: "160px",
      render: (req: StaffRequest) => (
        <Link to={`/staff/requests/${req.id}`} className="font-semibold text-blue-600 hover:underline dark:text-sky-400">
          {req.reference_number}
        </Link>
      ),
    },
    {
      header: "Name",
      sortable: "firstname_or_office",
      width: "200px",
      render: (req: StaffRequest) => {
        const payorName = formatPayorName(req);
        return (
          <div className="min-w-0">
            <p className="font-medium text-foreground truncate">{payorName || "—"}</p>
          </div>
        );
      },
    },
    {
      header: "Email",
      sortable: "email",
      width: "220px",
      render: (req: StaffRequest) => <span className="text-xs text-muted-foreground truncate">{formatEmail(req.email)}</span>,
    },
    {
      header: "Amount",
      sortable: "amount",
      width: "110px",
      align: "left" as const,
      className: "tabular-nums",
      render: (req: StaffRequest) => (
        <span className="tabular-nums font-medium text-foreground">
          {currencyFormatter.format(Number(req.amount || 0))}
        </span>
      ),
    },
    {
      header: "Membership",
      width: "130px",
      render: (req: StaffRequest) => <span className="text-xs text-muted-foreground">{req.membership?.member_code ?? 'N/A'}</span>,
    },
    {
      header: "Status",
      sortable: "status",
      width: "140px",
      align: "left" as const,
      render: (req: StaffRequest) => {
        const status = req.staff_input?.status ?? "unprocessed";
        return <StatusBadge status={status} />;
      },
    },
    {
      header: "Date Submitted",
      sortable: "created_at",
      width: "160px",
      align: "left" as const,
      render: (req: StaffRequest) => <span className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(req.created_at)}</span>,
    },
  ], []);

  const isFiltered = !!searchInput || !!statusInput || !!studentFilterInput || !!dateFromInput || !!dateToInput;

  if (query.isPending) {
    return (
      <Card className="border-border shadow-sm">
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-6 w-24" />
          </div>
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-md" />
            ))}
          </div>
        </div>
      </Card>
    );
  }

  if (query.isError) {
    return (
      <Card className="border-border shadow-sm">
        <CardContent className="py-12 text-center space-y-3">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <Inbox className="size-6" />
          </div>
          <h2 className="text-base font-semibold text-foreground">Failed to load staff requests</h2>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            {query.error instanceof ApiError ? query.error.message : "A network or server error occurred while retrieving requests."}
          </p>
          <Button variant="outline" size="sm" onClick={() => void query.refetch()} className="text-xs">
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  const data = query.data.data;
  const meta = query.data.meta;
  const total = meta?.total ?? 0;
  const lastPage = meta?.last_page ?? 1;
  const page = meta?.current_page ?? 1;

  const paginatedData = {
    data,
    links: [],
    from: ((page - 1) * (meta?.per_page ?? 10)) + 1,
    to: Math.min(page * (meta?.per_page ?? 10), total),
    total,
    current_page: page,
    last_page: lastPage,
  };

  return (
    <div className="space-y-4">
      <RequestTable
        title="Staff Requests"
        description="Manage incoming orders of payment, student verifications, and accounting codes."
        icon={FileText}
        columns={columns}
        resource={paginatedData}
        resourceKey="staff-requests"
        renderActions={(req) => {
          const status = req.staff_input?.status ?? "unprocessed";
          const isUnprocessed = status === "unprocessed";
          return (
            <>
              <Link
                to={`/staff/requests/${req.id}`}
                className={
                  isUnprocessed
                    ? "inline-flex size-8 items-center justify-center rounded-lg bg-amber-500 text-white transition-colors hover:bg-amber-600"
                    : "inline-flex size-8 items-center justify-center rounded-lg bg-blue-500 text-white transition-colors hover:bg-blue-600"
                }
                aria-label={
                  isUnprocessed ? "Edit payment request" : "View payment request"
                }
                title={
                  isUnprocessed ? "Edit payment request" : "View payment request"
                }
              >
                {isUnprocessed ? (
                  <Pencil className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </Link>
              {isAdmin && (
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="text-red-600 hover:bg-red-600/10 hover:text-red-600"
                  onClick={() => handleDeleteClick(req.id, req.reference_number)}
                  aria-label={`Delete ${req.reference_number}`}
                  title={`Delete ${req.reference_number}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </>
          );
        }}
        emptyIcon={Inbox}
        emptyMessage={isFiltered ? "No order of payment requests matched your active filters. Try adjusting your search query or date range." : "There are currently no staff requests in the queue."}
        onPageChange={setPage}
        search={searchInput}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search reference, name, email..."
        status={statusInput}
        onStatusChange={setStatusInput}
        statusOptions={statusOptions}
        statusPlaceholder="All Statuses"
        studentFilter={studentFilterInput}
        onStudentFilterChange={setStudentFilterInput}
        dateFrom={dateFromInput}
        onDateFromChange={setDateFromInput}
        dateTo={dateToInput}
        onDateToChange={setDateToInput}
        onFilterSubmit={handleFilterSubmit}
        onFilterReset={handleResetFilters}
        onReload={handleReload}
        customToolbar={
          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={handleOpenEmailModal}
              className="h-10 gap-2 rounded-lg bg-emerald-700 px-4 text-white hover:bg-emerald-800"
            >
              <Mail className="h-4 w-4" />
              <span>Send Email</span>
            </Button>
            {canImport && (
              <Button type="button" onClick={() => setIsImportDialogOpen(true)} className="h-10 min-w-32 gap-2 rounded-lg px-4 bg-[#0062cc] text-white hover:bg-[#0055b3] dark:bg-[#0062cc] dark:text-white dark:hover:bg-[#0055b3]">
                <Upload className="size-4 shrink-0" />
                <span>Import CSV</span>
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleExport()}
              disabled={exporting}
              aria-busy={exporting}
              aria-label={exporting ? "Export is being generated" : "Export staff requests to Excel"}
              className="h-10 min-w-32 gap-2"
            >
              {exporting ? (
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{exporting ? "Exporting…" : "Export Excel"}</span>

            </Button>
          </div>

        }
        sortOptions={sortOptions}
        enableColumnSorting={true}
        highlightDuration={2000}
        actionsWidth="100px"
        sort={activeFilters.sort}
        direction={activeFilters.direction}
        onSortChange={handleSortChange}
        filterActions={
          canImport ? (
            <ImportPreviewDialog
              open={isImportDialogOpen}
              onOpenChange={(open) => {
                setIsImportDialogOpen(open);
                // Keep an active batch observable after the dialog is closed.
                if (!open && (!importBatch || ["completed", "failed", "cancelled"].includes(importBatch.status))) {
                  resetImportState();
                }
              }}
              stage={importStage}
              cleanCsv={cleanCsv}
              responsesCsv={responsesCsv}
              previewResult={previewResult}
              selectedCount={selectedReferences.size}
              progress={importBatch && importStage !== "previewed" ? { status: importStage, processed: importBatch.processed, total: importBatch.total, error: importBatch.error ?? importBatch.error_message } : null}
              onCleanFileChange={(file) => { setCleanCsv(file); setPreviewResult(null); setImportStage("idle"); }}
              onResponsesFileChange={(file) => { setResponsesCsv(file); setPreviewResult(null); setImportStage("idle"); }}
              onPreview={() => void handlePreview()}
              onConfirm={() => void handleImport()}
              onBack={() => setImportStage("idle")}


            />
          ) : undefined}
      />
      < DeleteConfirmation
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        isPending={deleteMutation.isPending}
        description={`Are you sure you want to delete request ${deleteTarget?.ref}? This action cannot be undone.`}
      />
      < BulkEmailModal open={isEmailModalOpen} onOpenChange={setIsEmailModalOpen} />
    </div >
  );
}