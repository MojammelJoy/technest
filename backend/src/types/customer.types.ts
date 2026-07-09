import type { SafeUser } from "@/types/auth.types";

/* Order-stat aggregates are deliberately left off the list shape — a
   paginated list of 20+ customers would otherwise need 20+ extra
   aggregate queries (or one expensive groupBy) just to render a table.
   They're only computed for the single-customer detail view instead. */
export type CustomerListItem = SafeUser;

export interface CustomerDetail extends SafeUser {
  totalOrders: number;
  totalSpent: number;
  lastOrderAt: Date | null;
}
