/**
 * @gemstone/core/client — browser-safe public API.
 *
 * Only export factories and types that are safe in Client Components.
 * Never re-export server services (Inquiry, email, Node builtins, etc.).
 *
 * Import from `@gemstone/core/client`, not `@gemstone/core`, in `'use client'` code.
 */
export {
  createWishlistService,
  type WishlistService,
  type WishlistServiceDeps,
} from './services/wishlist.service';
