import { reactive } from 'vue'

/** Being taken to another part of the page by a button (see `travel`). */
export const trip = reactive({
  /** On the way. What passes by has not been seen, so it does not play. */
  on: false,
  /** The section that a tool led to, for as long as the way back is offered. */
  to: null as string | null,
  /** How far down the window the capture was when it was left. */
  from: 0
})
