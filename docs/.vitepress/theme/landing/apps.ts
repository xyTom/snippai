import type { IconName } from './icons'

/** The apps that come with Snippai, with the icon and colour each has there. */
export const APPS = {
  answer: { icon: 'message', color: '#3375bb' },
  text: { icon: 'text', color: '#3b4860' },
  translate: { icon: 'languages', color: '#167f85' },
  table: { icon: 'table', color: '#348059' },
  formula: { icon: 'sigma', color: '#8960b3' },
  code: { icon: 'code', color: '#3b4860' },
  color: { icon: 'pipette', color: '#bd4b70' },
  calendar: { icon: 'calendar', color: '#c74836' },
  rewrite: { icon: 'pen', color: '#a56329' },
  qr: { icon: 'qr', color: '#3b4860' },
  gif: { icon: 'film', color: '#8960b3' }
} as const satisfies Record<string, { icon: IconName; color: string }>

export type AppId = keyof typeof APPS
