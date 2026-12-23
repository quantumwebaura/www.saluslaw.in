import workData from './works.json';

export interface Work {
  id: string;
  slug: string;
  title: string;
  category: string;
  year: number | null;
  status: string;
  isPlaceholder: boolean;
  summary: string;
  description: string;
  approach: string;
  outcome: string | null;
  image: string | null;
}

export const works: Work[] = workData;

// Presentation only: preserve the existing five volumes' material and geometry seeds.
// All work content and navigation slugs come from works.json.
const volumes = [
  { shelfId: 'civil-litigation', color: '#34211B' },
  { shelfId: 'criminal-defence', color: '#1E1E1E' },
  { shelfId: 'family-matters', color: '#DCD8CF' },
  { shelfId: 'corporate-advisory', color: '#34211B' },
  { shelfId: 'property-disputes', color: '#1E1E1E' },
];
export const shelfWorks = works.map((work, index) => ({
  ...work,
  ...(volumes[index] ?? { shelfId: work.id, color: '#34211B' }),
}));
