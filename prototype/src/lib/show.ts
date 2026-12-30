import { createContext, useContext } from 'react'
import { SAMPLE_SHOW } from './content.ts'
import { firstName, initials } from './model.ts'

/** The show on the page. Guests and friends see the show, not Poducer. */
export const ShowContext = createContext(SAMPLE_SHOW)

export function useShow() {
  const show = useContext(ShowContext)
  return {
    ...show,
    initials: initials(show.name),
    hostFirst: firstName(show.host),
    hostInitials: initials(show.host),
  }
}
