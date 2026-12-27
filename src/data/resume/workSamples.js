import { contact } from './contact.js';

const samples = [
  { label: 'Agentica source', url: contact.github + '/Agentica' },
  { label: 'Coppermine case study', url: contact.portfolio + 'coppermine/' },
];

export function workSamples(profile) {
  return profile?.published === true && ['senior-dotnet', 'ai-systems'].includes(profile.id)
    ? samples : [];
}
