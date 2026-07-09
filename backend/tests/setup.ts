import { vi } from "vitest";

/* Silences winston during the whole suite — individual tests can still
   assert on calls since these remain real vi.fn() spies. Applied via
   vitest.config.ts's setupFiles, so it's live before any test module
   (and anything it imports) runs. */
vi.mock("@config/logger", () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    http: vi.fn(),
    debug: vi.fn(),
  },
  morganStream: { write: vi.fn() },
}));
