import { ProfileRegistry } from './profiles/index.js';
import { career } from './career.js';
import { buildProfileView } from './viewBuilder.js';

export const resumeData = { ...career, profiles: ProfileRegistry };
export const DEFAULT_PROFILE_ID = ProfileRegistry.defaultProfileId;

export function getProfileView(profileSlug = DEFAULT_PROFILE_ID) {
  return buildProfileView(resumeData, profileSlug);
}

export default resumeData;
