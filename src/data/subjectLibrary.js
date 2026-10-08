import { experiments } from './experiments.js';
import { sciencePracticals, electronicsPracticals, electronicsProjects } from './activityCatalog.js';
import { engineeringProjects } from './engineeringProjects.js';

const experimentPaths = {
  pendulum: '/virtual-lab/pendulum',
  'ohms-law': '/virtual-lab/ohms-law',
  refraction: '/virtual-lab/refraction',
  titration: '/virtual-lab/titration',
};
const experimentIcons = { pendulum: '↔', 'ohms-law': 'Ω', refraction: '△', titration: '⚗' };

export const hubActivities = [
  ...experiments.map(activity => ({ ...activity, path: experimentPaths[activity.id], icon: experimentIcons[activity.id] })),
  ...sciencePracticals.map(activity => ({ ...activity, path: `/virtual-lab/activity/${activity.id}` })),
  ...electronicsProjects.map(activity => ({ ...activity, subject: 'Electronics', path: `/virtual-lab/electronics/${activity.id}` })),
  ...electronicsPracticals.map(activity => ({ ...activity, subject: 'Electronics', path: `/virtual-lab/electronics-bench/${activity.id}` })),
  ...engineeringProjects.map(activity => ({ ...activity, subject: activity.department, path: `/virtual-lab/engineering/${activity.id}` })),
];

const subjectDetails = {
  Physics: ['PHY', '#397660', 'Explore motion, forces, light, electricity, and waves.'],
  Chemistry: ['CHEM', '#997443', 'Discover reactions, gases, separation, and electrochemistry.'],
  Electronics: ['ELEC', '#6460a8', 'Build circuits and explore electronic components.'],
  Telecommunication: ['TC', '#437b92', 'Experiment with signals, modulation, sampling, and antennas.'],
  Mechanical: ['MECH', '#a0664c', 'Explore machines, heat transfer, and mechanical systems.'],
  'Computer Science': ['CS', '#586b9c', 'Try algorithms, operating systems, and computer networks.'],
  Civil: ['CIVIL', '#77744a', 'Explore structures, surveying, and construction materials.'],
};

export const labSubjects = [...new Set(hubActivities.map(activity => activity.subject))].map(title => {
  const [short, color, description] = subjectDetails[title] || [title.slice(0, 3).toUpperCase(), '#397660', `Explore ${title} activities.`];
  return {
    id: title.toLowerCase().replaceAll(' ', '-'), title, short, color, description,
    count: hubActivities.filter(activity => activity.subject === title).length,
    path: `/virtual-lab?subject=${encodeURIComponent(title)}`,
  };
});
