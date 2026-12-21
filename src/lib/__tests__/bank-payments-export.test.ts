import { describe, expect, it } from "vitest";
import { EXPORT_COLUMNS, exportFilename } from "@/lib/bank-payments-export";
import { PROBLEM_STATUSES } from "@/lib/ncba.functions";

describe("bank payments export", () => {
  it("names files by today's date without a range", () => {
    expect(exportFilename("csv", "", "", "2026-10-08")).toBe("bank-payments-2026-10-08.csv");
  });
  it("uses the selected date range in the filename", () => {
    expect(exportFilename("xlsx", "2026-10-01", "2026-10-08", "2026-10-09")).toBe("bank-payments-2026-10-01_to_2026-10-08.xlsx");
  });
  it("never exports the vend token", () => {
    expect(EXPORT_COLUMNS.map((c) => c.header)).not.toContain("Token");
  });
  it("lists failed and rejected payments under Needs attention, never completed ones", () => {
    expect(PROBLEM_STATUSES).toEqual(expect.arrayContaining(["failed", "rejected"]));
    expect(PROBLEM_STATUSES).not.toContain("completed");
  });
  it("reports an M-Pesa payment's token as generated only when a token exists", () => {
    const tokenStatus = EXPORT_COLUMNS.find((c) => c.header === "Token Status")!;
    const row = { source: "mpesa", status: "completed", token: null } as never;
    expect(tokenStatus.value(row)).toBe("Not generated");
    expect(tokenStatus.value({ source: "mpesa", status: "completed", token: "1234" } as never)).toBe("Generated");
  });
});
