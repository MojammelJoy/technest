import type { Address } from "@prisma/client";

/* Plain passthrough — Address has no Decimal/enum fields needing
   conversion, unlike Product/Order. */
export type AddressResponse = Address;
