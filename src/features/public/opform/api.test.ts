import { describe, expect, it, vi } from "vitest";
import { getOpOptions, submitOpForm } from "./api";
import { api } from "../../../api/client";

vi.mock("../../../api/client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../api/client")>()),
  api: vi.fn(),
}));

describe("public OP API", () => {
  it("rejects an invalid options envelope", async () => {
    vi.mocked(api).mockResolvedValue({ data: { positionDesignations: [] } });
    await expect(getOpOptions()).rejects.toMatchObject({
      status: 502,
      message: "The public order-of-payment options response is invalid.",
    });
  });

  it("builds multipart submissions", async () => {
    vi.mocked(api).mockResolvedValue({
      data: { reference_number: "OP-1", access_token: "token" },
    });
    await submitOpForm({
      email: "a@example.com",
      amount: "10",
      documents: [new File(["pdf"], "receipt.pdf")],
    });
    const options = vi.mocked(api).mock.calls[0][1];
    expect(options?.method).toBe("POST");
    expect(options?.body).toBeInstanceOf(FormData);
  });
});
