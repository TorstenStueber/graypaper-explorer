// Paste into the console of the running app (or run it from a tool): visits
// the given routes and lists what does not fit. Result in window.__res:
// route -> [ms to load, formulas, verbatim quotes that scroll, page overflow, defects].
window.sweep = async (paths) => {
  const res = (window.__res = {})
  window.__done = false
  // Measure every card, not only those in view.
  if (!document.getElementById('sweep-style')) {
    const st = document.createElement('style')
    st.id = 'sweep-style'
    st.textContent = '.reader-card { content-visibility: visible !important }'
    document.head.append(st)
  }
  for (const p of paths) {
    const t = performance.now()
    location.hash = '#' + p
    // Loaded: main shows the route, and the number of formulas is stable.
    let last = -1, same = 0, ms = 0
    for (let i = 0; i < 400 && same < 1; i++) {
      await new Promise((r) => setTimeout(r, 40))
      const c = document.querySelectorAll('main .formula').length
      const shown = document.querySelector('main').dataset.path
      if (c === last && decodeURIComponent(shown) === decodeURIComponent(p)) same++
      else { same = 0; last = c; ms = performance.now() - t }
    }
    await new Promise((r) => setTimeout(r, 60)) // formulas are fitted after layout
    const m = document.querySelector('main')
    const R = m.getBoundingClientRect().left + m.clientWidth
    const out = []
    let n = 0, quotes = 0
    const names = localStorage.notation === 'names'
    // The index is the same on every page: look at it once.
    for (const f of (names && p === paths[0] ? document : m).querySelectorAll('.formula')) {
      if (names && !f.closest('details:not([open])')) {
        // No symbol of the paper may show in names mode: Greek letters, or
        // blackboard, calligraphic and Fraktur ones.
        const h = f.querySelector('.katex-html')
        const sym = /[\u0370-\u03ff\u2648-\u2653]/.test(h?.textContent ?? '') || h?.querySelector('.mathbb, .mathcal, .mathfrak')
        if (sym && !f.closest('[data-legend]')) out.push(`symbol ${f.closest('section[id]')?.id ?? ''} ${h.textContent.slice(0, 50)}`)
        // A single Latin letter is a symbol too, except the counting letters
        // and type variables (GENERIC in src/model/notation.ts).
        let before = ''
        const walk = document.createTreeWalker(h ?? document.createElement('i'), NodeFilter.SHOW_TEXT)
        while (walk.nextNode()) {
          const t = walk.currentNode.textContent.replace(/\u200b/g, '')
          const cls = walk.currentNode.parentElement.className
          if (!t) continue
          // Part of a name typeset in pieces (its last letter before a prime).
          const inName = /[A-Za-z]$/.test(before) && /mathit|mathrm|mathbf|mathsf|textsf|texttt|mathtt/.test(cls)
          const counting = /^[ijknxyTX]$/.test(t) && /mathnormal|mathit/.test(cls)
          if (/^[A-Za-z]$/.test(t) && /\bmord\b/.test(cls) && !inName && !counting) out.push(`letter ${t} (${cls}) in ${h.textContent.slice(0, 50)}`)
          before = t
        }
      }
      if (!m.contains(f)) continue
      n++
      const s = f.closest('section[id]')?.id ?? ''
      if (f.querySelector('.katex-error')) out.push(`error ${s} ${f.textContent.slice(0, 60)}`)
      const k = f.querySelector('.katex-display')
      if (!k) {
        if (f.closest('.truncate, [data-graph]')) continue // cut off with an ellipsis, or in a graph's own canvas
        const q = f.getBoundingClientRect()
        if (q.width && q.right > R + 2) out.push(`inline ${s} ${f.textContent.slice(0, 40)}`)
        continue
      }
      const over = k.scrollWidth > k.clientWidth + 3
      const size = parseFloat(k.style.fontSize || '1')
      if (f.classList.contains('paper')) quotes += over
      else if (over || size < 0.75) out.push(`${over ? 'over' : 'small'} ${s} ${k.scrollWidth}/${k.clientWidth} ${size.toFixed(2)}`)
    }
    res[p] = [Math.round(ms), n, quotes, m.scrollWidth > m.clientWidth + 3, out]
  }
  window.__done = true
}
window.sweepPages = ['overview', 'notation', 'header', 'safrole', 'recent-history', 'authorization', 'services', 'work', 'disputes', 'reporting', 'accumulation', 'statistics', 'off-chain', 'appendix-utilities', 'appendix-serialization', 'appendix-merklization', 'appendix-erasure', 'appendix-pvm', 'appendix-pvm-instructions', 'appendix-pvm-gas', 'appendix-invocations', 'appendix-host-calls'].map((s) => '/read/' + s).concat('/', '/read', '/timeline', '/issues', '/notation', '/graph')
