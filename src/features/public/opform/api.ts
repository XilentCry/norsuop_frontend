import { ApiError, api } from "../../../api/client";

export type Option = {
  id: number;
  name?: string;
  member_code?: string;
  member_desc?: string;
  payment_desc?: string;
  course_code?: string;
  course_desc?: string;
  school_year?: string;
  semester?: string;
};
export type OpOptions = {
  data: {
    memberships: Option[];
    paymentOptions: Option[];
    courses: Option[];
    academicTerms: Option[];
    collegeOffices: Option[];
    positionDesignations: Option[];
  };
};
export type OpSubmission = {
  data: { reference_number: string; access_token: string };
};

function isOption(value: unknown): value is Option {
  return Boolean(value && typeof value === "object" && "id" in value);
}

function parseOpOptions(payload: unknown): OpOptions {
  const data = payload && typeof payload === "object" && "data" in payload
    ? (payload as { data?: unknown }).data
    : undefined;
  const keys = [
    "memberships",
    "paymentOptions",
    "courses",
    "academicTerms",
    "collegeOffices",
    "positionDesignations",
  ] as const;
  const optionData = data as Record<string, unknown> | undefined;
  if (!optionData || keys.some((key) => !Array.isArray(optionData[key]))) {
    throw new ApiError(502, {
      message: "The public order-of-payment options response is invalid.",
    });
  }
  return {
    data: Object.fromEntries(
      keys.map((key) => [key, (optionData[key] as unknown[]).filter(isOption)]),
    ) as OpOptions["data"],
  };
}

export async function getOpOptions(signal?: AbortSignal) {
  return parseOpOptions(await api<unknown>("/api/v1/public/opform/options", { signal }));
}

export function submitOpForm(
  values: Record<string, string | File | File[] | undefined>,
): Promise<OpSubmission> {
  const form = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) continue;
    if (Array.isArray(value))
      value.forEach((file) => form.append(`${key}[]`, file));
    else form.append(key, value);
  }
  return api<OpSubmission>("/api/v1/public/opform", {
    method: "POST",
    body: form,
  });
}
