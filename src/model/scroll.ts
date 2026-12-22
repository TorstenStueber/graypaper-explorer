/**
 * Where the reader is on a page, so that Back can return there.
 *
 * A distance in pixels does not say it: cards out of view have placeholder
 * heights until they are laid out (.reader-card in index.css), and formulas
 * are refitted after the first layout. So we note an element and its place on
 * the screen, and on return keep it there until the page has settled.
 */
export interface Place {
  /** Pixels from the top; used where there is no element to hold on to. */
  y: number
  /** The card holding the element, if the page has cards. */
  card?: string
  /** The element: a formula, by its position in the card or page, of `count`. */
  index?: number
  count?: number
  /** Its distance from the top of the scrolling area. */
  offset?: number
  /** The card's distance, for when the element is not found again. */
  cardOffset?: number
}

const area = () => document.querySelector<HTMLElement>('main')

/** The current place: that of `at` (what was clicked), else of the first formula in view. */
export function placeNow(at?: Element | null): Place {
  const main = area()
  if (!main) return { y: 0 }
  const y = main.scrollTop
  if (y === 0 && !at) return { y }
  const top = main.getBoundingClientRect().top
  const inView = (e: Element) => e.getBoundingClientRect().bottom > top
  const clicked = at && main.contains(at) ? at : undefined
  const card = clicked ? clicked.closest('.reader-card') : [...main.querySelectorAll('.reader-card')].find(inView)
  const formulas = [...(card ?? main).querySelectorAll('.formula')]
  const f = clicked?.closest('.formula') ?? formulas.find(inView)
  const held = f ?? card
  if (!held) return { y }
  return { y, card: card?.id, index: f ? formulas.indexOf(f) : undefined, count: formulas.length, offset: held.getBoundingClientRect().top - top, cardOffset: card ? card.getBoundingClientRect().top - top : undefined }
}

/** What to hold on to, and at which distance from the top. */
function find(p: Place): [Element, number] | undefined {
  const main = area()
  const card = p.card ? document.getElementById(p.card) : undefined
  if (!main || (p.card && !card) || p.offset === undefined) return undefined
  if (p.index === undefined) return card ? [card, p.offset] : undefined
  const formulas = (card ?? main).querySelectorAll('.formula')
  // Something that was unfolded is folded again: the numbering is off.
  if (formulas.length === p.count) return [formulas[p.index], p.offset]
  return card && p.cardOffset !== undefined ? [card, p.cardOffset] : undefined
}

let stopLast = () => {}

/**
 * Go to a place and stay until nothing has moved for a while, or the reader
 * acts, or another place is asked for. Returns a function that stops it.
 */
export function goTo(p: Place): () => void {
  const main = area()
  stopLast()
  if (!main) return () => {}
  let frame = 0
  let still = 0
  const end = performance.now() + 3000
  const acts = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
  const stop = () => {
    cancelAnimationFrame(frame)
    for (const a of acts) window.removeEventListener(a, acted, true)
  }
  // The swipe that went back still sends sideways wheel events.
  const acted = (e: Event) => {
    if (e instanceof WheelEvent && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
    stop()
  }
  stopLast = stop
  main.scrollTop = p.y
  const step = () => {
    const held = find(p)
    // Without anything to hold on to, the page may still have to grow to p.y.
    const off = held ? held[0].getBoundingClientRect().top - main.getBoundingClientRect().top - held[1] : p.y - main.scrollTop
    if (Math.abs(off) >= 1) {
      main.scrollTop += off
      still = 0
    } else still++
    if (still > 20 || performance.now() > end) stop()
    else frame = requestAnimationFrame(step)
  }
  for (const a of acts) window.addEventListener(a, acted, true)
  step()
  return stop
}
