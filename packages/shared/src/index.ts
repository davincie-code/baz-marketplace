/**
 * @baz/shared - Shared types, schemas, constants, and utilities
 * Used by both the Next.js web app and API routes
 */

// Constants
export * from './constants/categories';
export * from './constants/areas';

// Schemas
export * from './schemas';

// Utilities
export * from './utils/phone';

// Types
export type { Area } from './constants/areas';