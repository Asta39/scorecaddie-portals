/**
 * Reveal's fade-in, as a small state machine driven by IntersectionObserver
 * reports. A picture is only hidden (armed) once the observer has reported it
 * below the fold, so if the observer never fires, or JavaScript never runs,
 * everything stays visible.
 */
export type RevealState = {
  /** Hidden, waiting to fade in. */
  armed: boolean
  /** Scrolled into view. */
  shown: boolean
  /** Nothing more to do; stop observing. */
  done: boolean
}

export const REVEAL_START: RevealState = { armed: false, shown: false, done: false }

export function onReport(state: RevealState, report: { intersecting: boolean; below: boolean }): RevealState {
  if (state.done) return state
  if (report.intersecting) return { armed: state.armed, shown: true, done: true }
  if (state.armed) return state
  // First report: below the fold it waits to fade in; on screen or above, leave it alone.
  return report.below ? { armed: true, shown: false, done: false } : { ...state, done: true }
}

export const isHidden = (state: RevealState) => state.armed && !state.shown
