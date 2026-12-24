import { describe, expect, it } from "vitest";
import { navGroupsForRoles } from "../portal-nav";

const adminLabels = navGroupsForRoles(["admin"]).flatMap((group) =>
  group.items.map((item) => item.label),
);

describe("admin sidebar", () => {
  it("does not show Agent Management", () => {
    expect(adminLabels).not.toContain("Agent Management");
  });
  it("does not show Account Settings", () => {
    expect(adminLabels).not.toContain("Account Settings");
  });
  it("still shows the other management modules", () => {
    for (const label of [
      "Resident Management",
      "Landlord Management",
      "Property Management",
      "Vendor Management",
      "Service Provider",
      "User Management",
    ]) {
      expect(adminLabels).toContain(label);
    }
  });
  it("labels the admin jobs route Jobs Management", () => {
    const items = navGroupsForRoles(["admin"]).flatMap((group) => group.items);
    const jobs = items.find((item) => item.to === "/jobs");
    expect(jobs?.label).toBe("Jobs Management");
    expect(adminLabels).not.toContain("Jobs");
  });
});

describe("resident sidebar", () => {
  it("hides the Financial Services menu", () => {
    const groups = navGroupsForRoles(["resident"]);
    expect(groups.map((g) => g.heading)).not.toContain("FINANCIAL SERVICES");
    const links = groups.flatMap((g) => g.items.map((i) => i.to));
    for (const to of ["/resident/insurance", "/resident/loans", "/resident/sacco", "/resident/pay-as-you-go"]) expect(links).not.toContain(to);
  });
});

describe("staff sidebars", () => {
  it.each(["admin", "vendor", "landlord"] as const)("hides the Financial Services menu for %s", (role) => {
    expect(navGroupsForRoles([role]).map((g) => g.heading)).not.toContain("FINANCIAL SERVICES");
  });
  it("keeps Pay-as-you-go Management out of the administrator menu", () => {
    const items = navGroupsForRoles(["admin"]).flatMap((g) => g.items);
    expect(items.map((i) => i.to)).not.toContain("/pay-as-you-go");
    expect(items.map((i) => i.label)).not.toContain("Pay-as-you-go Management");
  });
  it("keeps the vendor financial pages out of the menu", () => {
    const links = navGroupsForRoles(["vendor"]).flatMap((g) => g.items.map((i) => i.to));
    for (const to of ["/vendor/insurance", "/vendor/loans", "/vendor/sacco", "/vendor/pay-as-you-go"]) expect(links).not.toContain(to);
  });
});

describe("vendor sidebar", () => {
  const groups = navGroupsForRoles(["vendor"]);
  const communications = groups.find((group) => group.heading === "COMMUNICATIONS");
  const insights = groups.find((group) => group.heading === "INSIGHTS");

  it("shows Notifications under COMMUNICATIONS", () => {
    expect(communications?.items.map((item) => item.to)).toContain("/vendor/notifications");
    expect(communications?.items.find((item) => item.to === "/vendor/notifications")?.label).toBe("Notifications");
  });

  it("no longer lists Notifications under INSIGHTS", () => {
    expect(insights?.items.map((item) => item.to)).not.toContain("/vendor/notifications");
    expect(insights?.items.map((item) => item.label)).toEqual(["Reports"]);
  });

  it("keeps Instant Chat in COMMUNICATIONS", () => {
    expect(communications?.items.map((item) => item.to)).toContain("/chat");
  });
});

describe("resident sidebar support section", () => {
  const headings = navGroupsForRoles(["resident"]).map((group) => group.heading);

  it("is titled SUPPORT", () => {
    expect(headings).toContain("SUPPORT");
  });

  it("does not use the old SUPPORT & COMMUNICATION title", () => {
    expect(headings).not.toContain("SUPPORT & COMMUNICATION");
  });
});

describe("resident sidebar notifications", () => {
  const groups = navGroupsForRoles(["resident"]);
  const communications = groups.find((group) => group.heading === "COMMUNICATIONS");
  const support = groups.find((group) => group.heading === "SUPPORT");

  it("shows My Notifications under COMMUNICATIONS", () => {
    expect(communications?.items.map((item) => item.to)).toContain("/resident/notifications");
    expect(communications?.items.find((item) => item.to === "/resident/notifications")?.label).toBe("My Notifications");
  });

  it("no longer lists My Notifications under SUPPORT", () => {
    expect(support?.items.map((item) => item.to)).not.toContain("/resident/notifications");
    expect(support?.items.map((item) => item.label)).toEqual(["Resident Support", "Surveys & Feedback"]);
  });
});

describe("administrator sidebar notifications", () => {
  const groups = navGroupsForRoles(["admin"]);
  const communications = groups.find((group) => group.heading === "COMMUNICATIONS");

  it("shows Notifications under COMMUNICATIONS", () => {
    expect(communications?.items.find((item) => item.to === "/notifications")?.label).toBe("Notifications");
  });

  it("lists Notifications in no other section", () => {
    for (const group of groups.filter((g) => g.heading !== "COMMUNICATIONS")) {
      expect(group.items.map((item) => item.to)).not.toContain("/notifications");
    }
  });
});

describe("landlord sidebar notifications", () => {
  const groups = navGroupsForRoles(["landlord"]);
  const communications = groups.find((group) => group.heading === "COMMUNICATIONS");

  it("shows Notifications under COMMUNICATIONS", () => {
    expect(communications?.items.find((item) => item.to === "/landlord/notifications")?.label).toBe("Notifications");
  });

  it("lists Notifications in no other section", () => {
    for (const group of groups.filter((g) => g.heading !== "COMMUNICATIONS")) {
      expect(group.items.map((item) => item.to)).not.toContain("/landlord/notifications");
    }
  });
});
