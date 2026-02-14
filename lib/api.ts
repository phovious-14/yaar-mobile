export * from './api/applications';
export * from './api/drops';
export { updateDrop } from './api/drops';
export * from './api/profile';
export * from './api/ratings';

import { fetchDropApplications, fetchMyApplications } from './api/applications';
import { fetchDropById, fetchDrops, fetchMyDrops } from './api/drops';
import { fetchProfile } from './api/profile';

// Aliases for backward compatibility
export const getDrops = fetchDrops;
export const getDropById = fetchDropById;
export const getMyDrops = fetchMyDrops;
export const getProfile = fetchProfile;
export const getDropApplications = fetchDropApplications;
export const getMyApplications = fetchMyApplications;

