import type { Body } from './content'
import type { AppId } from './apps'
import { euler } from './math'
import { XLSX_TYPE, workbook } from './workbook'

/** What the buttons of the result card do. On this page they do the real thing. */

/** What an app puts on the clipboard. */
export function plain(body: Body): string {
  switch (body.kind) {
    case 'formula':
      return body.latex
    case 'text':
      return body.text
    case 'table':
      return [body.head, ...body.rows].map((row) => row.join('\t')).join('\n')
    case 'code':
      return body.code
    case 'answer':
      return [...body.steps, body.result].join('\n')
    case 'colors':
      return body.colors.map((color) => color.hex).join('\n')
    case 'event':
      return [body.title, body.when, body.where].join('\n')
  }
}

function save(name: string, content: BlobPart, type: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([content], { type }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}

function saveWorkbook(rows: string[][]) {
  // Numbers as numbers, so that Excel can work with them.
  const cells = rows.map((row, n) =>
    row.map((cell) => (n && /^[\d.,]+$/.test(cell) ? Number(cell.replaceAll(',', '')) : cell))
  )
  save('snippai-table.xlsx', workbook(cells), XLSX_TYPE)
}

function saveEvent(body: Extract<Body, { kind: 'event' }>) {
  const line = (text: string) => text.replace(/[\\,;]/g, '\\$&')
  const event = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Snippai//Homepage//EN',
    'BEGIN:VEVENT',
    `UID:${body.start}@snip.js.org`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART:${body.start}`,
    `SUMMARY:${line(body.title)}`,
    `LOCATION:${line(body.where)}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n')
  save('snippai-event.ics', event, 'text/calendar')
}

/** The main button. False when the browser refused. */
export async function primary(app: AppId, body: Body): Promise<boolean> {
  if (app === 'calendar' && body.kind === 'event') {
    saveEvent(body)
    return true
  }
  return copy(plain(body))
}

/** The button next to it. False when the browser refused. */
export async function secondary(app: AppId, body: Body): Promise<boolean> {
  if (body.kind === 'table') saveWorkbook([body.head, ...body.rows])
  else if (body.kind === 'formula') save('snippai-formula.svg', euler.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" color="#000"'), 'image/svg+xml')
  else if (body.kind === 'code') save('snippai-code.py', body.code, 'text/x-python')
  else if (body.kind === 'colors') {
    return copy(`:root {\n${body.colors.map((color, n) => `  --color-${n + 1}: ${color.hex};`).join('\n')}\n}`)
  } else if (body.kind === 'event') return copy(plain(body))
  else save(app === 'answer' ? 'snippai-answer.md' : 'snippai-text.txt', plain(body), 'text/plain')
  return true
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
