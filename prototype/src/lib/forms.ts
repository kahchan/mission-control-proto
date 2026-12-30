import { isIsoDay } from './dates.ts'

/** The wrong fields of a form, in the order of the form. The keys are the field names. */
export type Problems = Record<string, string>

export function checkShow(given: { name: string; host: string }): Problems {
  return {
    ...(!given.name.trim() && { name: 'Write the show name.' }),
    ...(!given.host.trim() && { host: 'Write your name.' }),
  }
}

export function checkRecording(given: { recordOn: string; time: string }, today: string): Problems {
  return {
    ...((!isIsoDay(given.recordOn) || given.recordOn < today) && {
      recordOn: 'Choose a day from today.',
    }),
    ...(!/^\d{2}:\d{2}/.test(given.time) && { time: 'Choose a time.' }),
  }
}

export function checkEpisode(
  given: { guest: string; recordOn: string; time: string },
  today: string,
): Problems {
  return {
    ...(!given.guest.trim() && { guest: 'Write the guest’s name.' }),
    ...checkRecording(given, today),
  }
}
