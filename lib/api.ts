import { fetchProfile } from './api/profile';

export * from './api/profile';
export * from './api/inquiries';
export * from './api/quotes';
export * from './api/support';

// Aliases for backward compatibility
export const getProfile = fetchProfile;
