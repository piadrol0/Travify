import "server-only";
import { updateTag } from "next/cache";

/**
 * Call after changing anything a person can see about themselves: bookings,
 * cart, notifications, name. `refresh()` alone isn't enough, because it leaves
 * prefetched pages (which include the header's counts) as they were. Expiring
 * a tag also clears those. No cached data uses this tag, so nothing is rebuilt.
 */
export const refreshPersonalPages = () => updateTag("personal");
