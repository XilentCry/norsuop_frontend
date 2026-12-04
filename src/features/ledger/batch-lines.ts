export type BatchEntryType = "ar" | "payment" | "adjustment";
export type BatchMembership = "" | "NAPU" | "NORSUFFA";
export type BatchLatinHonor = "" | "SUMMA" | "MAGNA" | "CUM_LAUDE";

export const LATIN_HONOR_OPTIONS = [
  { value: "SUMMA", label: "Summa Cum Laude (100%)", shortLabel: "Summa", rate: 1 },
  { value: "MAGNA", label: "Magna Cum Laude (75%)", shortLabel: "Magna", rate: 0.75 },
  { value: "CUM_LAUDE", label: "Cum Laude (50%)", shortLabel: "Cum Laude", rate: 0.5 },
] as const;

export function latinHonorDiscount(amount: number, honor: BatchLatinHonor): number {
  return amount * (LATIN_HONOR_OPTIONS.find((option) => option.value === honor)?.rate ?? 0);
}

export interface BatchLine {
  id: string;
  entry_type: BatchEntryType;
  particulars: string;
  units: string;
  rate: string;
  amount: string;
  /** True only after the user directly edits Amount. */
  isAmountManual: boolean;
  reference_number: string;
  membership: BatchMembership;
  latin_honor: BatchLatinHonor;
  remarks: string;
}

let batchLineCounter = 0;

export function emptyBatchLine(
  particulars = "Tuition Fee",
): BatchLine {
  batchLineCounter += 1;

  return {
    id: `line-${Date.now()}-${batchLineCounter}`,
    entry_type: "ar",
    particulars,
    units: "",
    rate: "",
    amount: "",
    isAmountManual: false,
    reference_number: "",
    membership: "",
    latin_honor: "",
    remarks: "",
  };
}

export function updateBatchLine(
  line: BatchLine,
  patch: Partial<BatchLine>,
): BatchLine {
  const next = { ...line, ...patch };

  if (patch.entry_type && patch.entry_type !== "ar") {
    next.membership = "";
    next.latin_honor = "";
  }

  // Keep calculated amounts synchronized while preserving explicit overrides.
  if (patch.amount !== undefined) {
    next.isAmountManual = patch.amount !== "";
  }

  if (
    (patch.units !== undefined || patch.rate !== undefined) &&
    !next.isAmountManual
  ) {
    const units = parseFloat(next.units);
    const rate = parseFloat(next.rate);
    next.amount =
      !Number.isNaN(units) && !Number.isNaN(rate) && units > 0
        ? (units * rate).toFixed(2)
        : "";
  }

  return next;
}

export function batchLineAmount(line: BatchLine): number {
  const explicit = parseFloat(line.amount);
  if (!Number.isNaN(explicit) && line.amount !== "") return explicit;

  const units = parseFloat(line.units);
  const rate = parseFloat(line.rate);
  if (!Number.isNaN(units) && !Number.isNaN(rate)) return units * rate;

  return Number.isNaN(explicit) ? 0 : explicit;
}
