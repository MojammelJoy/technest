import { createApp } from "@/app";

/* createApp() is a pure factory with no shared state, so a fresh
   instance per test file is cheap and keeps suites isolated. */
export function buildTestApp() {
  return createApp();
}
