export type Inline =
  | { kind: 'plain' | 'bold' | 'code'; text: string }
  | { kind: 'link'; text: string; href: string }

export type Table = { header: Inline[][]; rows: Inline[][][]; widths: number[] }

export type Block =
  | { kind: 'heading'; text: string }
  | { kind: 'prose'; marker: string; indent: number; inlines: Inline[] }
  | { kind: 'table'; table: Table }
  | { kind: 'markdown'; text: string }

const FENCE = /^\s*(```|~~~)/
const HEADING = /^#{1,6}\s+(.*)$/
const LIST_ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/
const NEEDS_NATIVE = /<[a-z/]|(^|[^*\w])[*_][^\s*_]|~~|\$\$/i
const INLINE = /\*\*([^*]+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s)）」。，、；：！？]+)/g
const MAX_COLUMN = 40

export function parseInlines(text: string): Inline[] | null {
  const inlines: Inline[] = []
  let cursor = 0

  for (const match of text.matchAll(INLINE)) {
    const plain = text.slice(cursor, match.index)

    if (NEEDS_NATIVE.test(plain)) {
      return null
    }
    if (plain !== '') {
      inlines.push({ kind: 'plain', text: plain })
    }
    const [, bold, code, label, href, bare] = match

    if (bold !== undefined) {
      inlines.push({ kind: 'bold', text: bold })
    } else if (code !== undefined) {
      inlines.push({ kind: 'code', text: code })
    } else if (label !== undefined && href !== undefined) {
      inlines.push({ kind: 'link', text: label, href })
    } else if (bare !== undefined) {
      inlines.push({ kind: 'link', text: bare, href: bare })
    }
    cursor = match.index + match[0].length
  }

  const rest = text.slice(cursor)

  if (NEEDS_NATIVE.test(rest)) {
    return null
  }
  if (rest !== '') {
    inlines.push({ kind: 'plain', text: rest })
  }

  return inlines
}

function cellWidth(text: string): number {
  let width = 0

  for (const char of text) {
    width += /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]/.test(char) ? 2 : 1
  }

  return width
}

function splitRow(line: string): string[] {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim())
}

function parseTable(lines: string[]): Table | null {
  const [headerLine = '', divider = '', ...bodyLines] = lines

  if (!/^\s*\|?\s*:?-{2,}/.test(divider)) {
    return null
  }

  const headerCells = splitRow(headerLine)
  const bodyCells = bodyLines.map(line => {
    const cells = splitRow(line)

    return headerCells.map((_, column) => cells[column] ?? '')
  })
  const header = headerCells.map(parseInlines)
  const rows = bodyCells.map(cells => cells.map(parseInlines))

  if (header.some(cell => cell === null) || rows.some(row => row.some(cell => cell === null))) {
    return null
  }

  const plainText = (cell: string) => cell.replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  const widths = headerCells.map((cell, column) =>
    Math.min(MAX_COLUMN, Math.max(cellWidth(plainText(cell)), ...bodyCells.map(row => cellWidth(plainText(row[column] ?? ''))))),
  )

  return { header: header as Inline[][], rows: rows as Inline[][][], widths }
}

function prose(marker: string, indent: number, text: string, source: string): Block {
  const inlines = parseInlines(text)

  return inlines === null ? { kind: 'markdown', text: source } : { kind: 'prose', marker, indent, inlines }
}

export function toBlocks(markdown: string): Block[] {
  const lines = markdown.split('\n')
  const lineAt = (n: number) => lines[n] ?? ""
  const blocks: Block[] = []
  let i = 0

  while (i < lines.length) {
    const line = lineAt(i)

    if (line.trim() === '') {
      i += 1
      continue
    }

    if (FENCE.test(line)) {
      const fence = line.trim().slice(0, 3)
      let end = i + 1

      while (end < lines.length && !lineAt(end).trim().startsWith(fence)) {
        end += 1
      }
      blocks.push({ kind: 'markdown', text: lines.slice(i, end + 1).join('\n') })
      i = end + 1
      continue
    }

    const heading = HEADING.exec(line)

    if (heading !== null) {
      blocks.push({ kind: 'heading', text: line.trim().replace(/\*\*/g, '') })
      i += 1
      continue
    }

    if (/^\s*[|>]/.test(line)) {
      const start = i
      const opener = line.trim()[0]

      while (i < lines.length && lineAt(i).trim()[0] === opener) {
        i += 1
      }
      const group = lines.slice(start, i)
      const table = opener === '|' ? parseTable(group) : null
      blocks.push(table === null ? { kind: 'markdown', text: group.join('\n') } : { kind: 'table', table })
      continue
    }

    const item = LIST_ITEM.exec(line)

    if (item !== null) {
      const [, lead = "", bullet = "", first = ""] = item
      const indent = lead.length
      const marker = /\d/.test(bullet) ? bullet : "•"
      const body = [first]
      i += 1

      while (i < lines.length && lineAt(i).trim() !== '' && !LIST_ITEM.test(lineAt(i)) && /^\s+/.test(lineAt(i))) {
        body.push(lineAt(i).trim())
        i += 1
      }
      blocks.push(prose(marker, indent, body.join(' '), [line, ...body.slice(1)].join('\n')))
      continue
    }

    const start = i

    while (
      i < lines.length &&
      lineAt(i).trim() !== '' &&
      !FENCE.test(lineAt(i)) &&
      !HEADING.test(lineAt(i)) &&
      !LIST_ITEM.test(lineAt(i)) &&
      !/^\s*[|>]/.test(lineAt(i))
    ) {
      i += 1
    }
    const paragraph = lines.slice(start, i)
    blocks.push(prose('', 0, paragraph.map(l => l.trim()).join(' '), paragraph.join('\n')))
  }

  return blocks
}
