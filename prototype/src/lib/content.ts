export const SHOW = {
  name: 'The Long Runway',
  initials: 'LR',
  host: 'Mara Ellison',
  hostFirst: 'Mara',
  hostInitials: 'ME',
} as const

export const friendQuestions = (guest: string) =>
  ({
    1: `What is a story about ${guest} that ${guest} would never tell?`,
    2: `When did you first see what ${guest} is really like?`,
  }) as const
