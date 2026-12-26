/**
 * A one-sheet .xlsx file. It is written by hand so that `docs/` needs nothing
 * but VitePress: the site is built in a repository with its own dependencies.
 */

const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const OFFICE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const PACKAGE = 'http://schemas.openxmlformats.org/package/2006'
const PART = 'application/vnd.openxmlformats-officedocument.spreadsheetml'

export const XLSX_TYPE = `${PART}.sheet`

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function sheet(rows: (string | number)[][]) {
  const cell = (value: string | number, row: number, column: number) => {
    const at = `${String.fromCharCode(65 + column)}${row + 1}`
    return typeof value === 'number'
      ? `<c r="${at}"><v>${value}</v></c>`
      : `<c r="${at}" t="inlineStr"><is><t xml:space="preserve">${escape(value)}</t></is></c>`
  }
  const lines = rows.map((row, n) => `<row r="${n + 1}">${row.map((value, column) => cell(value, n, column)).join('')}</row>`)
  return `${HEAD}<worksheet xmlns="${MAIN}"><sheetData>${lines.join('')}</sheetData></worksheet>`
}

/** The table as a file. At most 26 columns, which is plenty for this page. */
export function workbook(rows: (string | number)[][]): Uint8Array {
  return zip({
    '[Content_Types].xml':
      `${HEAD}<Types xmlns="${PACKAGE}/content-types">` +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      `<Override PartName="/xl/workbook.xml" ContentType="${PART}.sheet.main+xml"/>` +
      `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="${PART}.worksheet+xml"/></Types>`,
    '_rels/.rels': `${HEAD}<Relationships xmlns="${PACKAGE}/relationships"><Relationship Id="rId1" Type="${OFFICE}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${HEAD}<workbook xmlns="${MAIN}" xmlns:r="${OFFICE}"><sheets><sheet name="Table1" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${HEAD}<Relationships xmlns="${PACKAGE}/relationships"><Relationship Id="rId1" Type="${OFFICE}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    'xl/worksheets/sheet1.xml': sheet(rows)
  })
}

function crc32(bytes: Uint8Array) {
  let crc = ~0
  for (const byte of bytes) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  return ~crc >>> 0
}

/** A zip archive with the files stored as they are. */
function zip(files: Record<string, string>) {
  const text = new TextEncoder()
  const little = (value: number, size: number) => Array.from({ length: size }, (_, n) => (value >>> (8 * n)) & 255)
  const body: number[] = []
  const index: number[] = []
  for (const [path, content] of Object.entries(files)) {
    const name = text.encode(path)
    const data = text.encode(content)
    // Version 2.0, UTF-8 names, stored, 1 January 1980, then checksum and sizes.
    const facts = [20, 0, 0, 8, 0, 0, 0, 0, 0x21, 0, ...little(crc32(data), 4), ...little(data.length, 4), ...little(data.length, 4), ...little(name.length, 2), 0, 0]
    index.push(0x50, 0x4b, 1, 2, 20, 0, ...facts, ...little(0, 10), ...little(body.length, 4), ...name)
    body.push(0x50, 0x4b, 3, 4, ...facts, ...name, ...data)
  }
  const count = little(Object.keys(files).length, 2)
  return Uint8Array.from([...body, ...index, 0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...count, ...count, ...little(index.length, 4), ...little(body.length, 4), 0, 0])
}
