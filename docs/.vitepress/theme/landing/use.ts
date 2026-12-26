import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

export const REPO = 'https://github.com/xyTom/snippai'
export const RELEASES = `${REPO}/releases/latest`

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Whether `el` is on screen. Starts false, also while rendering on the server. */
export function useInView(el: Ref<HTMLElement | null>, options: IntersectionObserverInit = {}) {
  const inView = ref(false)
  let observer: IntersectionObserver | undefined
  onMounted(() => {
    if (!el.value) return
    observer = new IntersectionObserver((entries) => {
      inView.value = entries[entries.length - 1].isIntersecting
    }, options)
    observer.observe(el.value)
  })
  onBeforeUnmount(() => observer?.disconnect())
  return inView
}

/** Runs `update` once per frame at most while the page scrolls or resizes. */
export function useScrollFrame(update: () => void) {
  let frame = 0
  const request = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0
      update()
    })
  }
  onMounted(() => {
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    update()
  })
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', request)
    window.removeEventListener('resize', request)
    cancelAnimationFrame(frame)
  })
}

/** Calls `step` with 0..1 over `ms`; resolves early when `alive()` turns false. */
export function tween(ms: number, step: (t: number) => void, alive: () => boolean = () => true) {
  return new Promise<void>((resolve) => {
    const start = performance.now()
    const tick = (now: number) => {
      if (!alive()) return resolve()
      const t = clamp((now - start) / ms, 0, 1)
      step(t)
      if (t < 1) requestAnimationFrame(tick)
      else resolve()
    }
    requestAnimationFrame(tick)
  })
}

/** ⌘ on Apple systems, Ctrl elsewhere. Rendered as ⌘ on the server. */
export function useIsApple() {
  const apple = ref(true)
  onMounted(() => {
    apple.value = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
  })
  return apple
}

export const SYSTEMS = ['macOS', 'Windows', 'Linux'] as const
export type System = (typeof SYSTEMS)[number]

/** The visitor's desktop system, or null when unknown or on a phone. */
export function useSystem() {
  const system = ref<System | null>(null)
  onMounted(() => {
    const ua = navigator.userAgent
    if (/Android|iPhone|iPad|Mobile/.test(ua)) return
    if (/Mac/.test(ua)) system.value = 'macOS'
    else if (/Win/.test(ua)) system.value = 'Windows'
    else if (/Linux|X11/.test(ua)) system.value = 'Linux'
  })
  return system
}
