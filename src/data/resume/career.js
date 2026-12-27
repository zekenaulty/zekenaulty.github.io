// One chronological source for the browser, static pages and private exports.
import aboutVariants from './aboutVariants.json' with { type: 'json' };
import skills from './skills.json' with { type: 'json' };
import aiResearch from './experience/ai-research.json' with { type: 'json' };
import storable from './experience/storable.json' with { type: 'json' };
import iadvantage from './experience/iadvantage.json' with { type: 'json' };
import contracting2016 from './experience/evodev-2016.json' with { type: 'json' };
import prestage from './experience/prestage-farms.json' with { type: 'json' };
import rural from './experience/rural-sourcing.json' with { type: 'json' };
import contracting2011 from './experience/evodev-2011.json' with { type: 'json' };
import solidEarth from './experience/solid-earth.json' with { type: 'json' };
import notRocketScience from './experience/not-rocket-science.json' with { type: 'json' };
import pkPromotions from './experience/pk-promotions.json' with { type: 'json' };
import rainmaker from './experience/rainmaker.json' with { type: 'json' };
import hancock from './experience/hancock-whitney.json' with { type: 'json' };
import litton from './experience/litton-avondale.json' with { type: 'json' };
import computerSpecialist from './experience/computer-specialist.json' with { type: 'json' };

const experience = [
  aiResearch, storable, iadvantage, contracting2016, prestage, rural, contracting2011,
  solidEarth, notRocketScience, pkPromotions, rainmaker, hancock, litton, computerSpecialist,
];
const experienceById = Object.fromEntries(experience.map(job => [job.id, job]));

export const career = { aboutVariants, skills, experience, experienceById };
