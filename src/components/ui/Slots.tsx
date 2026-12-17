// RESERVED upgrade slots (spec section 8). They render nothing in CORE and cause no layout shift.
// Commerce (separate quote) fills these; nothing else in the tree needs to change.
import { FEATURES } from "../../config/features";
import type { Product } from "../../data/types";

export const AccountSlot = () => (FEATURES.accounts ? null : null);
export const BagSlot = () => (FEATURES.commerce ? null : null);
export const CardActionSlot = (_: { product: Product }) => (FEATURES.commerce ? null : null);
export const PurchaseSlot = (_: { product: Product }) => (FEATURES.commerce ? null : null);
