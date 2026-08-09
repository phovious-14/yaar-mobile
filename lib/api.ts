export * from './api/profile';
export * from './api/inquiries';
export * from './api/quotes';
export * from './api/support';
export * from './api/support';

import { fetchProfile } from './api/profile';

// Aliases for backward compatibility
export const getProfile = fetchProfile;
