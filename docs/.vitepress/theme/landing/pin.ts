import { reactive } from 'vue'

/** The one thing on this page that can be pinned, and where it came from. */
export const pin = reactive({
  on: false,
  /** Window position of the capture when it was pinned, to lift off from. */
  from: { x: 0, y: 0, w: 0 }
})
