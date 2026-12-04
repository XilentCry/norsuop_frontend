import { describe, expect, it } from "vitest";
import {
  batchLineAmount,
  emptyBatchLine,
  updateBatchLine,
} from "./batch-lines";

describe("batch line amounts", () => {
  it("recalculates while a rate is entered progressively", () => {
    let line = updateBatchLine(emptyBatchLine(), { units: "9" });
    line = updateBatchLine(line, { rate: "5" });
    expect(line.amount).toBe("45.00");

    line = updateBatchLine(line, { rate: "50" });
    expect(line.amount).toBe("450.00");

    line = updateBatchLine(line, { rate: "500" });
    expect(line.amount).toBe("4500.00");
    expect(batchLineAmount(line)).toBe(4500);
  });

  it("preserves an amount explicitly entered by the user", () => {
    let line = updateBatchLine(emptyBatchLine(), {
      units: "9",
      rate: "500",
    });
    line = updateBatchLine(line, { amount: "4000" });
    line = updateBatchLine(line, { rate: "600" });

    expect(line.amount).toBe("4000");
    expect(line.isAmountManual).toBe(true);
    expect(batchLineAmount(line)).toBe(4000);
  });

  it("resumes automatic calculation after a manual amount is cleared", () => {
    let line = updateBatchLine(emptyBatchLine(), {
      units: "9",
      rate: "500",
      amount: "4000",
    });
    line = updateBatchLine(line, { amount: "" });
    line = updateBatchLine(line, { rate: "600" });

    expect(line.isAmountManual).toBe(false);
    expect(line.amount).toBe("5400.00");
  });
});
