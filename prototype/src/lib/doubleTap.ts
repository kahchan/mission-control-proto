const DOUBLE_TAP_MS = 400

/**
 * Ignores clicks for a moment after the screen changes. The second tap of a double tap
 * would otherwise press whatever is now in the same place.
 */
export function ignoreDoubleTap() {
  const swallow = (event: MouseEvent) => {
    event.stopPropagation()
    event.preventDefault()
  }
  const stop = () => window.removeEventListener('click', swallow, true)
  window.addEventListener('click', swallow, true)
  const timer = window.setTimeout(stop, DOUBLE_TAP_MS)
  return () => {
    window.clearTimeout(timer)
    stop()
  }
}
