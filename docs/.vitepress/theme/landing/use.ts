import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { trip } from './trip'

export const REPO = 'https://github.com/xyTom/snippai'
export const RELEASES = `${REPO}/releases/latest`

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Whether `el` is on screen, and not just passing by. Starts false, also while rendering on the server. */
export function useInView(el: Ref<HTMLElement | null>, options: IntersectionObserverInit = {}) {
  const seen = ref(false)
  let observer: IntersectionObserver | undefined
  onMounted(() => {
    if (!el.value) return
    observer = new IntersectionObserver((entries) => {
      seen.value = entries[entries.length - 1].isIntersecting
    }, options)
    observer.observe(el.value)
  })
  onBeforeUnmount(() => observer?.disconnect())
  return computed(() => seen.value && !trip.on)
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
      const t = ms ? clamp((now - start) / ms, 0, 1) : 1
      step(t)
      if (t < 1) requestAnimationFrame(tick)
      else resolve()
    }
    requestAnimationFrame(tick)
  })
}

const NAV = 58

/** Where the page has to be scrolled to for `el` to be looked at. */
function lookAt(el: HTMLElement) {
  const rect = el.getBoundingClientRect()
  // The window itself is its picture. Not a fraction short of it, or the menu stays in it.
  if (el.dataset.nav === 'hide') return Math.ceil(window.scrollY + rect.top)
  const { paddingTop, paddingBottom } = getComputedStyle(el)
  const height = rect.height - parseFloat(paddingTop) - parseFloat(paddingBottom)
  // In the middle, or from its top where it does not fit, clear of the way back.
  const above = Math.max(64, (window.innerHeight - NAV - height) / 2)
  return window.scrollY + rect.top + parseFloat(paddingTop) - NAV - above
}

/**
 * Scrolls to the element called `id`, at a speed that can be followed, and
 * takes the keyboard along. The visitor can stop it at any time. Resolves to
 * whether it got there. `top` is where in the window to put it, if that matters.
 */
export async function travel(id: string, top?: number) {
  const el = document.getElementById(id)
  if (!el || trip.on) return false
  trip.on = true
  let stopped = false
  const stop = () => (stopped = true)
  const STOPS = ['wheel', 'pointerdown', 'keydown'] as const
  STOPS.forEach((name) => window.addEventListener(name, stop, { passive: true }))

  const from = window.scrollY
  // Measured again on the way: what is above it can still change its height.
  const to = () => (top === undefined ? lookAt(el) : window.scrollY + el.getBoundingClientRect().top - top)
  await tween(
    reducedMotion() ? 0 : Math.min(700 + Math.abs(to() - from) * 0.1, 1600),
    (t) => window.scrollTo({ top: from + (to() - from) * easeInOut(t), behavior: 'instant' }),
    // Left for another page, there is nowhere to go.
    () => !(stopped ||= !el.isConnected)
  )
  STOPS.forEach((name) => window.removeEventListener(name, stop))
  if (!stopped) {
    el.tabIndex = -1
    el.focus({ preventScroll: true })
  }
  // Until what is on screen here is known, and no longer what passed by.
  await new Promise(requestAnimationFrame)
  await new Promise(requestAnimationFrame)
  trip.on = false
  return !stopped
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
