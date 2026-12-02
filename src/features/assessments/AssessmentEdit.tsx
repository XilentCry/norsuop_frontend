import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { ArrowLeft, Mail, Printer, RefreshCw, Search, Edit2, Save, X, Calendar as CalendarIcon } from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import { ApiError, apiUrl } from "../../api/client";
import {
  getAssessmentPrintSoaUrl,
  emailAssessmentSoa,
  getAssessment,
  getAssessmentCourses,
  updateAssessmentStatus,
  formatEmail,
  formatEnrolledUnder,
  formatContactNumber,
  type AssessmentStatus,
} from "./api";
import { useUpdateAssessment } from "./mutations";
import { useLedgerBalance, useLedgerRoster } from "../ledger/queries";
import type { Ledger } from "../ledger/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Calendar } from "@/components/ui/calendar";

const statuses: { value: AssessmentStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "mailed", label: "Mailed" },
  { value: "rejected", label: "Rejected" },
  { value: "completed", label: "Completed" },
];

const statusDotClass: Record<AssessmentStatus, string> = {
  pending: "bg-amber-500",
  mailed: "bg-blue-500",
  rejected: "bg-red-500",
  completed: "bg-emerald-500",
};

const enrolledUnderOptions = ["Undergraduate", "Graduate", "School of Law"];
const semesterOptions = ["First Semester", "Second Semester", "Summer"];
const schoolYearOptions = Array.from({ length: 20 }, (_, index) => {
  const currentYear = new Date().getFullYear();
  const startYear = (new Date().getMonth() >= 5 ? currentYear : currentYear - 1) - index;
  return `${startYear}-${startYear + 1}`;
});

function formatDate(value: string) {
  const date = parseISO(value);
  if (Number.isNaN(date.getTime())) return value;
  return format(date, "MMM dd, yyyy");
}

function formatSyLastAttended(value?: string | null) {
  if (!value) return "—";
  return value.replace(/^(sy|school\s+year)\s*/i, "").trim() || "—";
}

function SummaryCard({
  label,
  value,
  valueClassName = "text-foreground",
}: {
  label: string;
  value: number;
  valueClassName?: string;
}) {
  return (
    <Card className="border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`mt-1 text-base font-bold ${valueClassName}`}>
        {value.toLocaleString("en-PH", { style: "currency", currency: "PHP" })}
      </p>
    </Card>
  );
}

function ReadOnlyRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex min-h-16 items-center justify-between gap-4 border-b border-border/70 py-3 last:border-b-0">
      <span className="text-sm font-semibold text-blue-600 dark:text-blue-300">{label}</span>
      <p className="text-right text-base font-medium text-foreground dark:text-white">
        {value != null && String(value).trim() !== "" ? String(value) : "—"}
      </p>
    </div>
  );
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function AssessmentEdit() {
  const { id } = useParams();
  const client = useQueryClient();
  const [emailOpen, setEmailOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [note, setNote] = useState("");
  const [selectedLedgerStudentId, setSelectedLedgerStudentId] = useState<number | null>(null);
  const [selectedLedgerStudentKey, setSelectedLedgerStudentKey] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [isChangingStudent, setIsChangingStudent] = useState(false);

  // Edit states
  const [isEditingStudent, setIsEditingStudent] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [contactNum, setContactNum] = useState("");
  const [address, setAddress] = useState("");

  const [isEditingAcademic, setIsEditingAcademic] = useState(false);
  const [courseId, setCourseId] = useState("");
  const [enrolledUnder, setEnrolledUnder] = useState("");
  const [semester, setSemester] = useState("");
  const [syLastAttended, setSyLastAttended] = useState("");
  const [createdAt, setCreatedAt] = useState("");

  const assessmentQuery = useQuery({
    queryKey: ["assessment", id],
    queryFn: ({ signal }) => getAssessment(id ?? "", signal),
    enabled: Boolean(id),
  });

  const coursesQuery = useQuery({
    queryKey: ["assessment-courses"],
    queryFn: ({ signal }) => getAssessmentCourses(signal),
  });

  const courses = coursesQuery.data?.data ?? [];
  const courseOptions = courses.map((c) => ({
    value: String(c.id),
    label: `${c.course_code} — ${c.course_desc}`,
  }));

  const assessment = assessmentQuery.data?.data;

  useEffect(() => {
    if (assessment) {
      if (!isEditingStudent) {
        setFirstName(assessment.first_name ?? "");
        setMiddleName(assessment.middle_name ?? "");
        setLastName(assessment.last_name ?? "");
        setStudentId(assessment.student_id ?? "");
        setEmail(assessment.email ?? "");
        setContactNum(assessment.contact_num ?? "");
        setAddress(assessment.address ?? "");
      }
      if (!isEditingAcademic) {
        setCourseId(assessment.course?.id ? String(assessment.course.id) : "");
        setEnrolledUnder(assessment.enrolled_under ?? "");
        setSemester(assessment.semester ?? "");
        setSyLastAttended(assessment.sy_last_attended ?? "");
        setCreatedAt(assessment.created_at ? format(parseISO(assessment.created_at), "yyyy-MM-dd") : "");
      }
    }
  }, [assessment, isEditingStudent, isEditingAcademic]);

  const updateMutation = useUpdateAssessment();
  const statusMutation = useMutation({
    mutationFn: (newStatus: AssessmentStatus) => updateAssessmentStatus(id ?? "", newStatus),
    onSuccess: () => {
      toast.success("Assessment status updated successfully.");
      void client.invalidateQueries({ queryKey: ["assessment", id] });
      void client.invalidateQueries({ queryKey: ["assessments"] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Failed to update status.");
    },
  });

  const handleSaveStudent = () => {
    if (!assessment) return;
    updateMutation.mutate(
      {
        id: assessment.id,
        payload: {
          first_name: firstName,
          middle_name: middleName || null,
          last_name: lastName,
          student_id: studentId || null,
          email: email || null,
          contact_num: contactNum || null,
          address: address || null,
        },
      },
      {
        onSuccess: () => {
          toast.success("Student information updated successfully.");
          setIsEditingStudent(false);
        },
        onError: (err) => {
          toast.error(err instanceof ApiError ? err.message : "Failed to update student information.");
        },
      }
    );
  };

  const handleSaveAcademic = () => {
    if (!assessment) return;
    updateMutation.mutate(
      {
        id: assessment.id,
        payload: {
          course_id: courseId ? Number(courseId) : null,
          enrolled_under: enrolledUnder || null,
          semester: semester || null,
          sy_last_attended: syLastAttended || null,
          created_at: createdAt ? `${createdAt} 00:00:00` : null,
        },
      },
      {
        onSuccess: () => {
          toast.success("Course and academic information updated successfully.");
          setIsEditingAcademic(false);
        },
        onError: (err) => {
          toast.error(err instanceof ApiError ? err.message : "Failed to update academic information.");
        },
      }
    );
  };

  const graduateRosterQuery = useLedgerRoster("graduate", true);
  const lawRosterQuery = useLedgerRoster("law", true);
  const [activeLedger, setActiveLedger] = useState<Ledger>("graduate");

  const combinedCandidates = useMemo(() => {
    const graduateStudents = graduateRosterQuery.data?.data ?? [];
    const lawStudents = lawRosterQuery.data?.data ?? [];
    return [
      ...graduateStudents.map((s) => ({
        key: `graduate:${s.id}`,
        name: s.name,
        studentId: s.student_number,
        ledger: "graduate" as Ledger,
      })),
      ...lawStudents.map((s) => ({
        key: `law:${s.id}`,
        name: s.name,
        studentId: s.student_number,
        ledger: "law" as Ledger,
      })),
    ];
  }, [graduateRosterQuery.data?.data, lawRosterQuery.data?.data]);

  const balanceQuery = useLedgerBalance(
    activeLedger,
    selectedLedgerStudentId ?? undefined,
  );

  const canonicalLedgerStudentKey = assessment?.ledgerStatement?.selectedStudent?.key ?? "";
  const ledgerStudentKey =
    selectedLedgerStudentKey ||
    (selectedLedgerStudentId ? `${activeLedger}:${selectedLedgerStudentId}` : canonicalLedgerStudentKey);
  const availableCandidates = assessment?.ledgerStatement?.candidates ?? [];

  const emailMutation = useMutation({
    mutationFn: () => {
      if (!id || !ledgerStudentKey) {
        throw new Error("Select a student with ledger records before emailing the statement.");
      }
      return emailAssessmentSoa(id, {
        subject,
        recipient_name: recipientName,
        note,
        ledger_student: ledgerStudentKey,
      });
    },
    onSuccess: () => {
      setEmailOpen(false);
      toast.success("Statement of Account emailed successfully.");
      void client.invalidateQueries({ queryKey: ["assessment", id] });
      void client.invalidateQueries({ queryKey: ["assessments"] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Unable to send the statement email.");
    },
  });

  useEffect(() => {
    if (assessment) {
      if (assessment.enrolled_under === "School of Law") {
        setActiveLedger("law");
      } else if (assessment.enrolled_under === "Graduate") {
        setActiveLedger("graduate");
      }

      if (assessment?.student_id && selectedLedgerStudentId === null) {
        const matchingStudent = combinedCandidates.find((s) => s.studentId === assessment.student_id);
        if (matchingStudent) {
          setActiveLedger(matchingStudent.ledger);
          const numericId = Number(matchingStudent.key.split(":")[1]);
          setSelectedLedgerStudentId(numericId);
          setSelectedLedgerStudentKey(matchingStudent.key);
        }
      }
      const selectedCandidate = assessment?.ledgerStatement?.selectedStudent;
      if (selectedCandidate && selectedLedgerStudentId === null) {
        const [ledgerPart, idPart] = selectedCandidate.key.split(":");
        const parsedLedger = (ledgerPart === "law" ? "law" : "graduate") as Ledger;
        const numericId = Number(idPart || selectedCandidate.pdfQueryValue);
        if (Number.isInteger(numericId) && numericId > 0) {
          setActiveLedger(parsedLedger);
          setSelectedLedgerStudentId(numericId);
          setSelectedLedgerStudentKey(selectedCandidate.key);
        }
      }
    }
  }, [assessment, selectedLedgerStudentId, combinedCandidates]);

  if (assessmentQuery.isPending)
    return <div className="p-6 text-muted-foreground">Loading assessment...</div>;
  if (assessmentQuery.isError || !assessment)
    return (
      <Card className="border-destructive/30 bg-destructive/5 p-6">
        <h1 className="text-xl font-bold text-destructive">Unable to load assessment</h1>
        <p className="mt-2 text-sm">
          {assessmentQuery.error instanceof ApiError ? assessmentQuery.error.message : "Assessment loading failed."}
        </p>
        <Button className="mt-4" variant="outline" onClick={() => void assessmentQuery.refetch()}>
          <RefreshCw /> Try again
        </Button>
      </Card>
    );

  const selectedStatus =
    statuses.find((s) => s.value === (assessment.status ?? "pending")) ?? statuses[0];
  const displayName = [assessment.first_name, assessment.middle_name, assessment.last_name].filter(Boolean).join(" ");

  const openEmail = () => {
    if (!ledgerStudentKey) {
      emailMutation.reset();
      return;
    }
    setSubject(`Statement of Account - ${assessment.reference_number}`);
    setRecipientName(`${assessment.first_name} ${assessment.last_name}`);
    setNote("");
    setEmailOpen(true);
  };

  const emailPreviewHtml = `<!DOCTYPE html>
<html>
  <body style="font-family: Arial, sans-serif; color: #1e293b; margin: 0; padding: 16px;">
    <p>Dear ${escapeHtml(recipientName.trim() || `${assessment.first_name} ${assessment.last_name}`)},</p>
    <p>
      Please find attached your Statement of Account
      (Reference No. <strong>${escapeHtml(assessment.reference_number)}</strong>)
      for ${escapeHtml(assessment.enrolled_under)} ${escapeHtml(assessment.semester)} ${escapeHtml(formatSyLastAttended(assessment.sy_last_attended))}.
    </p>
    ${note.trim() ? `<p>${escapeHtml(note).replace(/\n/g, "<br>")}</p>` : ""}
    <p>This statement includes your billed charges and payments for the requested term.</p>
    <p>Regards,<br>NORSU Accounting Office</p>
  </body>
</html>`;

  const allTransactions = balanceQuery.data?.transactions ?? [];
  const normalizeSy = (sy?: string) => (sy ?? "").trim().replace(/^sy\s+/i, "").toLowerCase();
  const normalizeSem = (sem?: string) => {
    const s = (sem ?? "").trim().toLowerCase();
    if (s.includes('1') || s.includes('first')) return 'first';
    if (s.includes('2') || s.includes('second')) return 'second';
    if (s.includes('sum') || s.includes('mid') || s.includes('3')) return 'summer';
    return s;
  };

  const termFilteredRecords = allTransactions.filter((r) => {
    const recordSy = normalizeSy(r.academic_term?.school_year);
    const assessmentSy = normalizeSy(assessment.sy_last_attended);
    const recordSem = normalizeSem(r.academic_term?.semester);
    const assessmentSem = normalizeSem(assessment.semester);

    const syMatches = !assessmentSy || !recordSy || recordSy === assessmentSy;
    const semMatches = !assessmentSem || !recordSem || recordSem === assessmentSem;

    return syMatches && semMatches;
  });

  const records = termFilteredRecords.length > 0 ? termFilteredRecords : allTransactions;
  const isFallbackRecords = termFilteredRecords.length === 0 && allTransactions.length > 0;
  const summary = records.reduce(
    (totals, r) => {
      const amount = Number(r.amount ?? 0);
      if (r.entry_type === "ar") totals.total_charges += amount;
      if (r.entry_type === "payment" || r.entry_type === "adjustment") {
        totals.total_payments += amount;
      }
      totals.outstanding_balance = totals.total_charges - totals.total_payments;
      return totals;
    },
    { total_charges: 0, total_payments: 0, outstanding_balance: 0 },
  );

  const statementCandidates = availableCandidates.length
    ? availableCandidates
    : combinedCandidates;
  const filteredStudentCandidates = statementCandidates.filter((s) => {
    const term = studentSearch.trim().toLowerCase();
    return !term || `${s.name} ${s.studentId ?? ""}`.toLowerCase().includes(term);
  });
  const selectedStudent = balanceQuery.data?.student;
  const selectedStudentName = selectedStudent
    ? (selectedStudent.name ?? `${selectedStudent.first_name ?? ""} ${selectedStudent.last_name ?? ""}`.trim())
    : "Student Record";

  const printStatement = () => {
    if (!id || !ledgerStudentKey) return;
    const printUrl = apiUrl(getAssessmentPrintSoaUrl(id, ledgerStudentKey));
    const printWindow = window.open(printUrl, "_blank");
    if (!printWindow) {
      window.alert("Please allow pop-ups to print the statement.");
    }
  };

  return (
    <>
      <div className="min-h-screen w-full min-w-0 space-y-4 bg-page-background">
        <Card className="rounded-2xl border border-border/70 bg-card px-2! py-2! shadow-sm">
          <CardHeader className="flex flex-col gap-4 p-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="bg-[#3399FF] bg-clip-text font-['Poppins'] text-2xl! font-black tracking-tight text-transparent sm:text-4xl">
              Assessment: {assessment.reference_number}
            </CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={assessment.status ?? "pending"}
                onValueChange={(value) => statusMutation.mutate(value as AssessmentStatus)}
                disabled={statusMutation.isPending}
              >
                <SelectTrigger className="w-40">
                  <span className="inline-flex items-center gap-2 capitalize">
                    <span aria-hidden="true" className={`size-2 rounded-full ${statusDotClass[selectedStatus.value]}`} />
                    {selectedStatus.label}
                  </span>
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      <span className="inline-flex items-center gap-2">
                        <span aria-hidden="true" className={`size-2 rounded-full ${statusDotClass[s.value]}`} />
                        {s.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Link
                to="/staff/assessments"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm font-medium hover:bg-muted"
              >
                <ArrowLeft /> Back
              </Link>
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
          {/* Student Information Card */}
          <Card className="h-full rounded-2xl border border-border/70 bg-card shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between p-4 sm:p-6 pb-2">
              <h2 className="text-sm font-bold tracking-wider text-primary uppercase">Student Information</h2>
              {!isEditingStudent ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditingStudent(true)}
                  className="h-8 gap-1.5"
                >
                  <Edit2 className="size-3.5" /> Edit
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsEditingStudent(false);
                      setFirstName(assessment.first_name ?? "");
                      setMiddleName(assessment.middle_name ?? "");
                      setLastName(assessment.last_name ?? "");
                      setStudentId(assessment.student_id ?? "");
                      setEmail(assessment.email ?? "");
                      setContactNum(assessment.contact_num ?? "");
                      setAddress(assessment.address ?? "");
                    }}
                    disabled={updateMutation.isPending}
                    className="h-8 gap-1"
                  >
                    <X className="size-3.5" /> Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSaveStudent}
                    disabled={updateMutation.isPending}
                    className="h-8 gap-1 bg-primary text-white"
                  >
                    <Save className="size-3.5" /> Save
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent className="p-4 sm:p-6 pt-2">
              {!isEditingStudent ? (
                <div className="rounded-xl border border-slate-100 px-4">
                  <ReadOnlyRow label="Full Name" value={displayName} />
                  <ReadOnlyRow label="Student ID" value={assessment.student_id} />
                  <ReadOnlyRow label="Email" value={formatEmail(assessment.email)} />
                  <ReadOnlyRow label="Contact Number" value={formatContactNumber(assessment.contact_num)} />
                  <ReadOnlyRow label="Address" value={assessment.address} />
                </div>
              ) : (
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground">First Name</label>
                      <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First Name" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground">Middle Name</label>
                      <Input value={middleName} onChange={(e) => setMiddleName(e.target.value)} placeholder="Middle Name" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground">Last Name</label>
                      <Input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last Name" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Student ID (9 Digits)</label>
                    <Input
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value.replace(/\D/g, "").slice(0, 9))}
                      placeholder="9 digits"
                      maxLength={9}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Email</label>
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Contact Number (Digits Only, up to 11)</label>
                    <Input
                      value={contactNum}
                      onChange={(e) => setContactNum(e.target.value.replace(/\D/g, "").slice(0, 11))}
                      placeholder="09123456789"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Address</label>
                    <Textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address" rows={2} />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Course & Academic Information Card */}
          <Card className="h-full rounded-2xl border border-border/70 bg-card shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between p-4 sm:p-6 pb-2">
              <h2 className="text-sm font-bold tracking-wider text-primary uppercase">Course & Academic Information</h2>
              {!isEditingAcademic ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditingAcademic(true)}
                  className="h-8 gap-1.5"
                >
                  <Edit2 className="size-3.5" /> Edit
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsEditingAcademic(false);
                      setCourseId(assessment.course?.id ? String(assessment.course.id) : "");
                      setEnrolledUnder(assessment.enrolled_under ?? "");
                      setSemester(assessment.semester ?? "");
                      setSyLastAttended(assessment.sy_last_attended ?? "");
                      setCreatedAt(assessment.created_at ? format(parseISO(assessment.created_at), "yyyy-MM-dd") : "");
                    }}
                    disabled={updateMutation.isPending}
                    className="h-8 gap-1"
                  >
                    <X className="size-3.5" /> Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSaveAcademic}
                    disabled={updateMutation.isPending}
                    className="h-8 gap-1 bg-primary text-white"
                  >
                    <Save className="size-3.5" /> Save
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent className="p-4 sm:p-6 pt-2">
              {!isEditingAcademic ? (
                <div className="rounded-xl border border-slate-100 px-4">
                  <ReadOnlyRow label="Course Code" value={assessment.course?.course_code} />
                  <ReadOnlyRow label="Course Description" value={assessment.course?.course_desc} />
                  <ReadOnlyRow label="Enrolled Under" value={formatEnrolledUnder(assessment.enrolled_under)} />
                  <ReadOnlyRow label="Semester" value={assessment.semester} />
                  <ReadOnlyRow label="SY Last Attended | SY Requested" value={formatSyLastAttended(assessment.sy_last_attended)} />
                  <ReadOnlyRow label="Submitted" value={formatDate(assessment.created_at)} />
                  <ReadOnlyRow
                    label="Status"
                    value={
                      assessment.status
                        ? statuses.find((item) => item.value === assessment.status)?.label
                        : "Pending"
                    }
                  />
                </div>
              ) : (
                <div className="space-y-4 pt-2">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Course</label>
                    <Combobox
                      items={courseOptions}
                      value={courseOptions.find((c) => c.value === courseId)?.label ?? ""}
                      onValueChange={(label) => {
                        const found = courseOptions.find((c) => c.label === label);
                        setCourseId(found ? found.value : "");
                      }}
                    >
                      <ComboboxInput
                        placeholder="Select course..."
                        aria-label="Course"
                        showClear={Boolean(courseId)}
                        className="h-10 w-full"
                      />
                      <ComboboxContent>
                        <ComboboxEmpty>No courses found.</ComboboxEmpty>
                        <ComboboxList>
                          {(option: { value: string; label: string }) => (
                            <ComboboxItem key={option.value} value={option.label}>
                              {option.label}
                            </ComboboxItem>
                          )}
                        </ComboboxList>
                      </ComboboxContent>
                    </Combobox>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground">Enrolled Under</label>
                      <Select value={enrolledUnder} onValueChange={(val) => setEnrolledUnder(val ?? "")}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select enrolled under..." />
                        </SelectTrigger>
                        <SelectContent>
                          {enrolledUnderOptions.map((opt) => (
                            <SelectItem key={opt} value={opt}>
                              {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground">Semester</label>
                      <Select value={semester} onValueChange={(val) => setSemester(val ?? "")}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select semester..." />
                        </SelectTrigger>
                        <SelectContent>
                          {semesterOptions.map((sem) => (
                            <SelectItem key={sem} value={sem}>
                              {sem}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground">SY Last Attended</label>
                      <Combobox
                        items={schoolYearOptions}
                        value={syLastAttended}
                        onValueChange={(value) => setSyLastAttended(value ?? "")}
                      >
                        <ComboboxInput
                          placeholder="Select School Year"
                          aria-label="School Year last attended"
                          className="h-10 w-full"
                          showClear={Boolean(syLastAttended)}
                        />
                        <ComboboxContent>
                          <ComboboxEmpty>No school year found.</ComboboxEmpty>
                          <ComboboxList>
                            {(year: string) => <ComboboxItem key={year} value={year}>SY {year}</ComboboxItem>}
                          </ComboboxList>
                        </ComboboxContent>
                      </Combobox>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground">Submitted Date</label>
                      <Popover>
                        <PopoverTrigger
                          render={
                            <Button
                              type="button"
                              variant="outline"
                              className="h-10 w-full justify-start gap-2 rounded-lg font-normal"
                            />
                          }
                        >
                          <CalendarIcon className="size-4 text-muted-foreground" />
                          {createdAt ? format(parseISO(createdAt), "MMM d, yyyy") : "Select date"}
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={createdAt ? parseISO(createdAt) : undefined}
                            onSelect={(selected) => setCreatedAt(selected ? format(selected, "yyyy-MM-dd") : "")}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Statement Printer Section */}
        <Card className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <CardHeader className="gap-3 border-b border-border sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle>Student Statement Printer</CardTitle>
              <CardDescription>
                Review ledger transactions for the requested term and print a formal SOA PDF.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsChangingStudent((current) => !current)}
                disabled={statementCandidates.length === 0}
              >
                <Search /> Change Student
              </Button>
              <Button variant="outline" onClick={openEmail} disabled={!ledgerStudentKey || emailMutation.isPending}>
                <Mail /> Email Statement
              </Button>
              <Button
                onClick={printStatement}
                disabled={!ledgerStudentKey || balanceQuery.isPending}
                className="bg-[#0062cc] text-white hover:bg-[#0055b3] dark:bg-[#0062cc] dark:text-white dark:hover:bg-[#0055b3]"
              >
                <Printer /> Print Statement
              </Button>
            </div>
          </CardHeader>
          {isChangingStudent && (
            <div className="border-b border-border bg-blue-50/40 px-4 py-4 sm:px-6">
              <div className="max-w-xl space-y-2">
                <label className="text-sm font-semibold text-foreground">Select student for statement</label>
                <div className="relative">
                  <Input
                    value={studentSearch}
                    onChange={(event) => setStudentSearch(event.target.value)}
                    placeholder="Search by name or student ID..."
                  />
                </div>
                <div className="max-h-60 overflow-y-auto rounded-lg border border-border bg-card">
                  {graduateRosterQuery.isPending || lawRosterQuery.isPending ? (
                    <p className="p-3 text-sm text-muted-foreground">Loading students...</p>
                  ) : filteredStudentCandidates.length === 0 ? (
                    <p className="p-3 text-sm text-muted-foreground">No matching students found.</p>
                  ) : (
                    filteredStudentCandidates.map((student) => (
                      <button
                        key={student.key}
                        type="button"
                        className={`block w-full px-3 py-2 text-left text-sm hover:bg-muted ${student.key === ledgerStudentKey ? "bg-primary/10 font-medium text-primary" : ""}`}
                        onClick={() => {
                          const [ledgerPart, idPart] = student.key.split(":");
                          const parsedLedger = (ledgerPart === "law" ? "law" : "graduate") as Ledger;
                          const parsedId = Number(idPart);
                          setActiveLedger(parsedLedger);
                          setSelectedLedgerStudentKey(student.key);
                          setSelectedLedgerStudentId(Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null);
                          setStudentSearch("");
                          setIsChangingStudent(false);
                        }}
                      >
                        {student.name} · {student.studentId ?? "—"}
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
          <CardContent className="space-y-6 p-4 sm:p-6">
            <>
                {selectedLedgerStudentId && balanceQuery.isPending ? (
                  <p className="text-sm text-muted-foreground">Loading ledger statement...</p>
                ) : selectedLedgerStudentId && balanceQuery.data ? (
                  <>
                    <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-900 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-100">
                      <p className="font-semibold text-blue-700 dark:text-blue-200">{selectedStudentName}</p>
                      <p className="text-sm text-blue-700 dark:text-blue-100">
                        {records.length} transaction{records.length === 1 ? "" : "s"} found.
                      </p>
                    </div>
                    {isFallbackRecords && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200 text-xs">
                        Showing all student transactions as requested term ({assessment.semester} {formatSyLastAttended(assessment.sy_last_attended)}) did not match exact term labels.
                      </div>
                    )}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <SummaryCard label="Total Billed Charges (AR)" value={summary.total_charges} />
                      <SummaryCard
                        label="Total Payments Received"
                        value={summary.total_payments}
                        valueClassName="text-emerald-600"
                      />
                      <SummaryCard label="Outstanding Balance" value={summary.outstanding_balance} />
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-border">
                      <table className="w-full min-w-180 text-left text-sm">
                        <thead className="border-b bg-muted/40">
                          <tr>
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3">Course</th>
                            <th className="px-4 py-3">Ref / OR #</th>
                            <th className="px-4 py-3">Particulars</th>
                            <th className="px-4 py-3">Type</th>
                            <th className="px-4 py-3 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {records.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                                No ledger transactions were found for this term.
                              </td>
                            </tr>
                          ) : (
                            records.map((record) => (
                              <tr key={record.id} className="border-b last:border-0">
                                <td className="px-4 py-3">{formatDate(record.transaction_date)}</td>
                                <td className="px-4 py-3">{record.course?.course_code ?? "—"}</td>
                                <td className="px-4 py-3">{record.reference_number ?? "—"}</td>
                                <td className="px-4 py-3">{record.particulars || "—"}</td>
                                <td className="px-4 py-3">
                                  <Badge variant={record.entry_type === "ar" ? "outline" : "secondary"}>
                                    {record.entry_type.toUpperCase()}
                                  </Badge>
                                </td>
                                <td className="px-4 py-3 text-right font-mono">
                                  {Number(record.amount ?? 0).toLocaleString("en-PH", {
                                    style: "currency",
                                    currency: "PHP",
                                  })}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">Select a student to preview ledger records.</p>
                )}
            </>
          </CardContent>
        </Card>
      </div>

      <Dialog open={emailOpen} onOpenChange={setEmailOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Email Statement of Account</DialogTitle>
            <DialogDescription>
              Review and customize the email before sending the Statement of Account PDF.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
            <div className="space-y-4 overflow-y-auto">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">To</label>
                <Input value={formatEmail(assessment.email)} disabled className="bg-slate-50 text-slate-600" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Recipient Name</label>
                <Input
                  value={recipientName}
                  onChange={(event) => setRecipientName(event.target.value)}
                  placeholder="Recipient name"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Subject</label>
                <Input value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="Email subject" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Additional Note (optional)</label>
                <Textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Add a personal note..."
                  rows={4}
                />
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Live Preview</label>
              <div className="overflow-hidden rounded-xl border border-border">
                <iframe title="Email preview" srcDoc={emailPreviewHtml} className="h-112 w-100 bg-card" />
              </div>
            </div>
          </div>
          {emailMutation.isError && (
            <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              {emailMutation.error instanceof ApiError
                ? emailMutation.error.message
                : emailMutation.error instanceof Error
                  ? emailMutation.error.message
                  : "Unable to send the statement email."}
            </p>
          )}
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              size="lg"
              className="min-h-11"
              onClick={() => setEmailOpen(false)}
              disabled={emailMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              size="lg"
              onClick={() => emailMutation.mutate()}
              disabled={emailMutation.isPending}
              className="min-w-32 bg-primary hover:bg-primary/90"
            >
              {emailMutation.isPending ? "Sending..." : "Send Email"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
