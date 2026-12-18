import { describe, expect, it } from "bun:test";
import { canTransitionBugStatus } from "../server/permissions/rbac";

describe("RBAC Bug Status Transitions", () => {
  it("allows assigned developer to move ASSIGNED -> IN_PROGRESS -> FIXED", () => {
    expect(
      canTransitionBugStatus({
        role: "DEVELOPER",
        oldStatus: "ASSIGNED",
        newStatus: "IN_PROGRESS",
        isAssignedDeveloper: true,
        isReporter: false,
      })
    ).toBe(true);

    expect(
      canTransitionBugStatus({
        role: "DEVELOPER",
        oldStatus: "IN_PROGRESS",
        newStatus: "FIXED",
        isAssignedDeveloper: true,
        isReporter: false,
      })
    ).toBe(true);
  });

  it("prevents unassigned developer from transitioning bug status", () => {
    expect(
      canTransitionBugStatus({
        role: "DEVELOPER",
        oldStatus: "ASSIGNED",
        newStatus: "IN_PROGRESS",
        isAssignedDeveloper: false,
        isReporter: false,
      })
    ).toBe(false);
  });

  it("prevents developer from marking their own fix as VERIFIED", () => {
    expect(
      canTransitionBugStatus({
        role: "DEVELOPER",
        oldStatus: "FIXED",
        newStatus: "VERIFIED",
        isAssignedDeveloper: true,
        isReporter: false,
      })
    ).toBe(false);
  });

  it("allows reporter tester to verify or reopen a FIXED bug", () => {
    expect(
      canTransitionBugStatus({
        role: "TESTER",
        oldStatus: "FIXED",
        newStatus: "VERIFIED",
        isAssignedDeveloper: false,
        isReporter: true,
      })
    ).toBe(true);

    expect(
      canTransitionBugStatus({
        role: "TESTER",
        oldStatus: "FIXED",
        newStatus: "REOPENED",
        isAssignedDeveloper: false,
        isReporter: true,
      })
    ).toBe(true);
  });
});
