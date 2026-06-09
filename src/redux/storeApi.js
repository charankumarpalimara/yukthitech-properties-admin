/**
 * Canonical Redux paths for the admin app.
 * All pages should import slices from `redux/slices/*` (registered in app/store.js).
 * The `features/` folder contains legacy duplicates — do not import from there except
 * dashboard which is still wired via features/dashboard until migrated.
 */

export * from './slices/authSlice';
export * from './slices/productsSlice';
export * from './slices/usersSlice';
