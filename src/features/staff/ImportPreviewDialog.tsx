import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LoaderCircle, Upload } from "lucide-react";
import type { OrderOfPaymentImportResult } from "./api";

export type ImportStage = "idle" | "previewing" | "previewed" | "importing" | "import-failed";

type ImportProgress = { status: string; processed?: number; total?: number; error?: string | null };

type ImportPreviewDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stage: ImportStage;
  cleanCsv: File | null;
  responsesCsv: File | null;
  previewResult: OrderOfPaymentImportResult | null;
  selectedCount: number;
  progress?: ImportProgress | null;
  onCleanFileChange: (file: File | null) => void;
  onResponsesFileChange: (file: File | null) => void;
  onPreview: () => void;
  onConfirm: () => void;
  onBack: () => void;
};

export function ImportPreviewDialog({
  open,
  onOpenChange,
  stage,
  cleanCsv,
  responsesCsv,
  previewResult,
  selectedCount,
  progress,
  onCleanFileChange,
  onResponsesFileChange,
  onPreview,
  onConfirm,
  onBack,
}: ImportPreviewDialogProps) {
  const exceptions = previewResult?.details.filter(
    (detail) => detail.status === "duplicate" || detail.status === "skipped" || detail.status === "unmatched",
  ) ?? [];
  const selectingFiles = stage === "idle" || stage === "previewing";
  const previewing = stage === "previewing";
  const confirming = stage === "previewed" || stage === "importing";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-[min(96vw,1200px)]! max-w-300! overflow-hidden p-0">
        <div className="border-b bg-muted/30 px-6 py-5 sm:px-8">
          <DialogHeader>
            <DialogTitle className="text-xl">Preview order-of-payment import</DialogTitle>
            <DialogDescription>
              Review the import summary and exceptions before saving anything. Only duplicate, skipped, and unmatched rows are listed below.
            </DialogDescription>
          </DialogHeader>
        </div>

        {selectingFiles ? (
          <div className="space-y-5 px-6 py-6 sm:px-8">
            <div className="rounded-xl border border-dashed bg-muted/20 p-5 sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-2 text-primary"><Upload className="size-5" /></div>
                <div><p className="font-medium">Choose import files</p><p className="text-sm text-muted-foreground">CSV files only. Preview does not write to the database.</p></div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="clean-data-csv" className="text-sm font-medium">Clean-data CSV <span className="text-destructive">*</span></label>
                  <input id="clean-data-csv" type="file" accept=".csv,text/csv" onChange={(event) => onCleanFileChange(event.target.files?.[0] ?? null)} className="block w-full rounded-md border bg-background p-2 text-sm" />
                  {cleanCsv && <p className="truncate text-xs text-muted-foreground">Selected: {cleanCsv.name}</p>}
                </div>
                <div className="space-y-2">
                  <label htmlFor="responses-csv" className="text-sm font-medium">Responses CSV <span className="font-normal text-muted-foreground">(optional)</span></label>
                  <input id="responses-csv" type="file" accept=".csv,text/csv" onChange={(event) => onResponsesFileChange(event.target.files?.[0] ?? null)} className="block w-full rounded-md border bg-background p-2 text-sm" />
                  {responsesCsv && <p className="truncate text-xs text-muted-foreground">Selected: {responsesCsv.name}</p>}
                </div>
              </div>
             </div>
            {progress && <div className="rounded-lg border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">{progress.status === "previewing" ? "Preview is being processed…" : "Import is being processed…"}{progress.total ? ` ${progress.processed ?? 0} of ${progress.total} rows processed.` : ""}</div>}
          </div>
          ) : previewResult ? (
          <div className="space-y-5 px-6 py-6 sm:px-8">
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-xl border bg-emerald-50 p-4 dark:bg-emerald-950/20"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Ready to import</p><p className="mt-1 text-2xl font-semibold text-emerald-700 dark:text-emerald-400">{selectedCount}</p></div>
              <div className="rounded-xl border bg-amber-50 p-4 dark:bg-amber-950/20"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Duplicates</p><p className="mt-1 text-2xl font-semibold text-amber-700 dark:text-amber-400">{previewResult.duplicates}</p></div>
              <div className="rounded-xl border bg-red-50 p-4 dark:bg-red-950/20"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Skipped</p><p className="mt-1 text-2xl font-semibold text-red-700 dark:text-red-400">{previewResult.skipped}</p></div>
              <div className="rounded-xl border bg-muted/50 p-4"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Unmatched</p><p className="mt-1 text-2xl font-semibold">{previewResult.unmatched}</p></div>
            </div>
            <div className="rounded-xl border">
              <div className="flex items-center justify-between border-b bg-muted/30 px-4 py-3"><div><h3 className="font-medium">Import exceptions</h3><p className="text-xs text-muted-foreground">Only duplicate, skipped, and unmatched rows require attention.</p></div><span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">{exceptions.length} rows</span></div>
              <div className="max-h-80 overflow-auto"><table className="w-full text-sm"><thead className="sticky top-0 border-b bg-background"><tr><th className="px-4 py-3 text-left">Row</th><th className="px-4 py-3 text-left">Reference</th><th className="px-4 py-3 text-left">Status</th><th className="px-4 py-3 text-left">Reason</th></tr></thead><tbody>
                {exceptions.map((detail) => <tr key={`${detail.row}-${detail.reference_number ?? ""}`} className="border-b last:border-0"><td className="px-4 py-3 text-muted-foreground">{detail.row}</td><td className="px-4 py-3 font-mono text-xs">{detail.reference_number ?? "—"}</td><td className="px-4 py-3"><span className={`rounded-full px-2 py-1 text-xs font-medium ${detail.status === "duplicate" ? "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300" : detail.status === "unmatched" ? "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300" : "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300"}`}>{detail.status}</span></td><td className="px-4 py-3 text-muted-foreground">{detail.message}</td></tr>)}
                {exceptions.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center text-sm text-muted-foreground">No duplicate, skipped, or unmatched rows found.</td></tr>}
              </tbody></table></div>
            </div>
            <div className="rounded-lg bg-muted/40 px-4 py-3 text-sm text-muted-foreground">All structurally valid rows are selected automatically. Duplicate, skipped, and unmatched rows remain excluded from the import.</div>
          </div>
        ) : null}

        <DialogFooter className="border-t bg-muted/20 px-6 pb-6 pt-4 sm:px-8">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          {confirming && <><Button type="button" variant="outline" onClick={onBack} disabled={stage === "importing"}>Back / Edit files</Button><Button type="button" onClick={onConfirm} disabled={stage === "importing" || selectedCount === 0}>
            {stage === "importing" && <LoaderCircle className="mr-2 size-4 animate-spin" aria-hidden="true" />}
            {stage === "importing" ? "Importing…" : `Confirm import (${selectedCount})`}
          </Button></>}
           {selectingFiles && <Button type="button" onClick={onPreview} disabled={!cleanCsv || previewing}>
             {previewing && <LoaderCircle className="mr-2 size-4 animate-spin" aria-hidden="true" />}
             {previewing ? "Previewing…" : "Preview import"}
           </Button>}

        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
