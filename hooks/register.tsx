import type { Register } from 'claude-code'

import { toBlocks } from './blocks'
import type { Inline, Table } from './blocks'

const PEACH = '#fab387'
const ROSE = '#f38ba8'
const MAUVE = '#cba6f7'
const SKY = '#89b4fa'
const CREAM = '#f9e2af'
const TEAL = '#94e2d5'
const GRAY = '#9399b2'
const RULE = '#585b70'
const PROMPT_ROW = '#585b70'
const PROMPT_TEXT = '#ffffff'
const COLUMN_GAP = 3
const FALLBACK_COLUMNS = 240

export const register: Register = on => {
  on('ui.render', { component: 'UserMessage' }, ($, e, next) => {
    if (e.surface !== 'terminal' || e.props.origin.kind !== 'composer') {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const edge = (glyph: string) => (
      <Box height={1} overflow="hidden">
        <Text color={PROMPT_ROW}>{glyph.repeat(e.viewport?.columns ?? FALLBACK_COLUMNS)}</Text>
      </Box>
    )

    return (
      <Box flexDirection="column">
        {edge('▄')}
        <Box flexDirection="row" backgroundColor={PROMPT_ROW} paddingRight={1}>
          <Box width={2} flexShrink={0}>
            <Text color={ROSE} backgroundColor={PROMPT_ROW}>›</Text>
          </Box>
          <Box flexGrow={1} flexShrink={1}>
            <Text color={PROMPT_TEXT} backgroundColor={PROMPT_ROW}>{e.props.text}</Text>
          </Box>
        </Box>
        {edge('▀')}
      </Box>
    )
  })

  on('ui.render', { component: 'AssistantMessage' }, ($, e, next) => {
    if (e.surface !== 'terminal' || e.props.isSummary === true) {
      return next(e)
    }

    const blocks = toBlocks(e.props.text)

    if (blocks.every(block => block.kind === 'markdown')) {
      return next(e)
    }

    const { Box, Text, Link, Markdown } = $.ui.resolve(e)

    const drawInline = (inline: Inline, index: number) => {
      const key = String(index)

      switch (inline.kind) {
        case 'bold':
          return <Text key={key} color={ROSE} weight="bold">{inline.text}</Text>
        case 'code':
          return <Text key={key} color={MAUVE}>{inline.text}</Text>
        case 'link':
          return (
            <Link key={key} href={inline.href}>
              <Text color={SKY} underline>{inline.text}</Text>
            </Link>
          )
        case 'plain':
          return <Text key={key}>{inline.text}</Text>
      }
    }

    const drawTable = (table: Table, key: string) => {
      const rule = (
        <Box flexDirection="row" columnGap={COLUMN_GAP}>
          {table.widths.map((width, column) => (
            <Text key={String(column)} color={RULE}>{'─'.repeat(width)}</Text>
          ))}
        </Box>
      )
      const row = (cells: Inline[][], isHeader: boolean, rowKey: string) => (
        <Box key={rowKey} flexDirection="column">
          <Box flexDirection="row" columnGap={COLUMN_GAP}>
            {cells.map((cell, column) => (
              <Box key={String(column)} width={table.widths[column] ?? 1} flexShrink={1}>
                {isHeader
                  ? <Text color={CREAM} weight="bold">{cell.map(inline => inline.text).join('')}</Text>
                  : <Text>{cell.map(drawInline)}</Text>}
              </Box>
            ))}
          </Box>
          {rule}
        </Box>
      )

      return (
        <Box key={key} flexDirection="column" paddingLeft={1}>
          {row(table.header, true, 'header')}
          {table.rows.map((cells, index) => row(cells, false, String(index)))}
        </Box>
      )
    }

    return (
      <Box flexDirection="row">
        <Box width={2} flexShrink={0}>
          <Text color={GRAY}>{e.props.isFirstOfReply ? '•' : ' '}</Text>
        </Box>
        <Box flexDirection="column" gap={1} flexGrow={1} flexShrink={1}>
          {blocks.map((block, index) => {
            const key = String(index)

            switch (block.kind) {
              case 'heading':
                return <Text key={key} color={PEACH} weight="bold">{block.text}</Text>
              case 'markdown':
                return <Markdown key={key} text={block.text} />
              case 'table':
                return drawTable(block.table, key)
              case 'prose':
                return block.marker === ''
                  ? <Text key={key}>{block.inlines.map(drawInline)}</Text>
                  : (
                    <Box key={key} flexDirection="row" paddingLeft={block.indent}>
                      <Text color={TEAL}>{`${block.marker} `}</Text>
                      <Text>{block.inlines.map(drawInline)}</Text>
                    </Box>
                  )
            }
          })}
        </Box>
      </Box>
    )
  })
}
