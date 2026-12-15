/** Browser-only automation shared by the Demo button and the Playwright runner. */
export async function runPlatformDemo({ pauseMs = 5000, signal } = {}) {
  const nav = () => [...document.querySelectorAll('.sidebar-nav button')]
  const initial = nav()
    .find((button) => button.getAttribute('aria-current') === 'page')
    ?.getAttribute('aria-label')
  const initialScroll = { left: window.scrollX, top: window.scrollY }
  const views = nav().map((button) => button.getAttribute('aria-label'))
  const ring = document.createElement('div')
  ring.className = 'demo-highlight'
  ring.setAttribute('aria-hidden', 'true')
  ring.hidden = true
  document.body.append(ring)
  document.documentElement.dataset.demoRunning = 'true'
  let target = null
  let observer = null
  const check = () => {
    if (signal?.aborted) throw new DOMException('Demo stopped', 'AbortError')
  }
  const wait = (ms) =>
    new Promise((resolve, reject) => {
      check()
      const finish = () => {
        signal?.removeEventListener('abort', abort)
        resolve()
      }
      const timer = setTimeout(finish, ms)
      const abort = () => {
        clearTimeout(timer)
        signal?.removeEventListener('abort', abort)
        reject(new DOMException('Demo stopped', 'AbortError'))
      }
      signal?.addEventListener('abort', abort, { once: true })
    })
  const measure = () => {
    if (!target?.isConnected) {
      ring.hidden = true
      return
    }
    const box = target.getBoundingClientRect()
    const left = Math.max(6, box.left - 6)
    const top = Math.max(6, box.top - 6)
    const right = Math.min(innerWidth - 6, box.right + 6)
    const bottom = Math.min(innerHeight - 6, box.bottom + 6)
    ring.hidden = right <= left || bottom <= top
    Object.assign(ring.style, {
      left: `${left}px`,
      top: `${top}px`,
      width: `${Math.max(0, right - left)}px`,
      height: `${Math.max(0, bottom - top)}px`,
    })
  }
  const visible = (element) => {
    const box = element.getBoundingClientRect()
    return (
      box.width > 60 &&
      box.height > 40 &&
      getComputedStyle(element).visibility !== 'hidden'
    )
  }
  window.addEventListener('scroll', measure, true)
  window.addEventListener('resize', measure)
  try {
    // Follow the existing navigation order; no separate demo pages or story steps.
    for (const view of views) {
      check()
      target = null
      ring.hidden = true
      nav()
        .find((button) => button.getAttribute('aria-label') === view)
        ?.click()
      await wait(350)
      window.scrollTo({ top: 0, behavior: 'instant' })
      const body = document.querySelector('.app-body')
      const drawer = body.querySelector(':scope > aside')
      const candidates = drawer
        ? [drawer]
        : [
            ...body.querySelectorAll(
              ':scope > section, main header, main section, main figure, main aside, main .card, main .farm-simulator, main > .metrics-panel'
            ),
          ]
      const regions = candidates
        .filter(visible)
        .filter(
          (element) =>
            !candidates.some(
              (parent) =>
                parent !== element &&
                parent.contains(element) &&
                !parent.matches('.farm-simulator')
            )
        )
      if (!regions.length)
        regions.push(...[...body.querySelectorAll('main')].filter(visible))
      for (const region of regions) {
        check()
        target = region
        observer?.disconnect()
        // Scroll large sections to their beginning, smaller ones to the centre.
        region.scrollIntoView({
          behavior: 'instant',
          block: region.offsetHeight > innerHeight - 100 ? 'start' : 'center',
        })
        measure()
        observer = new ResizeObserver(measure)
        observer.observe(region)
        ring.dataset.view = view
        ring.dataset.section = region.className
        window.dispatchEvent(
          new CustomEvent('platform-demo-highlight', {
            detail: { view, section: region.className },
          })
        )
        await wait(pauseMs)
      }
    }
  } finally {
    observer?.disconnect()
    window.removeEventListener('scroll', measure, true)
    window.removeEventListener('resize', measure)
    ring.remove()
    delete document.documentElement.dataset.demoRunning
    nav()
      .find((button) => button.getAttribute('aria-label') === initial)
      ?.click()
    requestAnimationFrame(() =>
      window.scrollTo({ ...initialScroll, behavior: 'instant' })
    )
  }
}
