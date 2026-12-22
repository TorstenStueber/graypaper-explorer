/**
 * Browser check: Back returns to where the reader was. For each page and
 * depth, click a symbol in view, go back, and measure how far that symbol is
 * from its old place on the screen; then the same for Forward. Run on the dev server like sweep.browser.js:
 * await backCheck([['/read/overview', 0.5], ...]) gives the failures.
 */
{
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  /** Wait, then for frames to be drawn: scroll events come with frames, and a pane in the background draws about one a second. */
  const settle = async (ms) => { await wait(ms); for (let i = 0; i < 4; i++) await new Promise((r) => requestAnimationFrame(r)) }
  const main = () => document.querySelector('main')
  const links = () => [...main().querySelectorAll('.formula [data-ref]')]
  window.backCheck = async (cases, tolerance = 3) => {
    const res = []
    for (const [path, depth] of cases) {
      location.hash = '#' + path
      await settle(900)
      main().scrollTo(0, main().scrollHeight * depth)
      await settle(700)
      const box = main().getBoundingClientRect()
      const seen = links().map((e, i) => [e, i]).filter(([e]) => { const r = e.getBoundingClientRect(); return !e.closest('a') && r.height && r.top > box.top + 20 && r.bottom < box.bottom - 20 })
      if (!seen.length) { res.push([path, depth, 'no link in view']); continue }
      const [el, i] = seen[seen.length >> 1]
      const top = el.getBoundingClientRect().top
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
      await settle(700)
      const there = location.hash
      main().scrollTo(0, main().scrollHeight * 0.4)
      await settle(400)
      const y = main().scrollTop
      history.back()
      await settle(1100)
      const off = links()[i] ? Math.round(links()[i].getBoundingClientRect().top - top) : NaN
      history.forward()
      await settle(900)
      const fwd = Math.round(main().scrollTop - y)
      res.push([path, depth, there, off, fwd, Math.abs(off) <= tolerance && Math.abs(fwd) <= 60 ? 'ok' : 'BAD'])
    }
    return res
  }
}
