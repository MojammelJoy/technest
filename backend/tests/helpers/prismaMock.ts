import type { PrismaClient } from "@prisma/client";
import { mockDeep, mockReset, type DeepMockProxy } from "vitest-mock-extended";
import { beforeEach, vi } from "vitest";

/* A single deep mock shared by every test file that imports this module.
   vi.mock hoists regardless of where it's called from, so importing this
   helper is enough to make every "@lib/prisma" import in the code under
   test resolve to this mock instead of a real PrismaClient. */
export const prismaMock = mockDeep<PrismaClient>();

vi.mock("@lib/prisma", () => ({
  prisma: prismaMock,
}));

/* $transaction has two real call shapes: an array of promises, or an
   interactive callback. mockDeep gives it no behavior by default, so
   every test that exercises a transaction needs it wired to actually
   run — done here once instead of in every test file that needs it. */
function applyTransactionBehavior(): void {
  prismaMock.$transaction.mockImplementation((arg: unknown) => {
    if (typeof arg === "function") {
      return (arg as (tx: typeof prismaMock) => unknown)(prismaMock) as Promise<unknown>;
    }
    return Promise.all(arg as Promise<unknown>[]);
  });
}

beforeEach(() => {
  mockReset(prismaMock);
  applyTransactionBehavior();
});

export type { DeepMockProxy };
