export const COLLECTIONS = {
  USERS: 'users',
  LESSONS: 'lessons',
  QUIZZES: 'quizzes',
  PROGRESS: 'progress',
  ORGANIZATIONS: 'organizations',
  SCHOOLS: 'schools',
  CURRICULA: 'curricula',
  PACKS: 'packs',
  VERSIONS: 'versions',
} as const;

export type CollectionName = typeof COLLECTIONS[keyof typeof COLLECTIONS];
