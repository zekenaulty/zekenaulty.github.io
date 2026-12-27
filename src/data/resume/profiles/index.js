// This is the public allowlist for both the browser and Node. Never glob private drafts.
import codeMonkey from './code-monkey.json' with { type: 'json' };
import backend from './backend-modernization.json' with { type: 'json' };
import desktop from './desktop-winforms.json' with { type: 'json' };
import fullstack from './fullstack-dotnet.json' with { type: 'json' };
import architecture from './solution-architect.json' with { type: 'json' };
import senior from './senior-dotnet.json' with { type: 'json' };
import systems from './ai-systems.json' with { type: 'json' };

const visible = [codeMonkey, senior, systems, backend, desktop, fullstack, architecture];
const byId = Object.fromEntries(visible.map(profile => [profile.id, profile]));
if (visible.some(profile => profile.published !== true || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(profile.id))
    || Object.keys(byId).length !== visible.length) {
  throw new Error('Every public profile must be explicitly published with a unique, valid slug.');
}

export const ProfileRegistry = { byId, all: visible, visible, defaultProfileId: codeMonkey.id };
export const getAllProfiles = () => visible;
export default ProfileRegistry;
