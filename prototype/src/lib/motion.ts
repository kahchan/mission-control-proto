/** Something that arrives. The reduced-motion rule in index.css leaves only the fade. */
export const FADE_IN = 'animate-in fade-in ease-out-strong duration-200'

/** The page after a send: the title comes first, and the rest follows it. */
export const LAND =
  'animate-in fade-in ease-out-strong duration-280 motion-safe:slide-in-from-bottom-2'
export const LAND_NEXT = `${LAND} delay-60 fill-mode-backwards`

const topOf = (element: Element) => element.getBoundingClientRect().top

/**
 * Makes a change that puts `elements` in a new order, and slides each one from its old place.
 * The page scrolls so that `anchor` stays where it is, under the pointer that moved it.
 */
export function glide(change: () => void, elements: HTMLElement[], anchor: HTMLElement) {
  // Measured before the old slides stop, so a quick second move starts from what is on the screen.
  const from = elements.map(topOf)
  const anchorFrom = topOf(anchor)
  const stop = () => elements.flatMap((e) => e.getAnimations()).forEach((a) => a.cancel())
  stop()
  change()
  window.scrollBy(0, topOf(anchor) - anchorFrom)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const by = elements.map((element, i) => from[i] - topOf(element))
  const options = { duration: 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
  elements.forEach((element, i) => {
    if (by[i]) element.animate([{ translate: `0 ${by[i]}px` }, { translate: '0 0' }], options)
  })
  anchor.animate([{ zIndex: 1 }, { zIndex: 1 }], options)
}
