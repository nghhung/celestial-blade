import type { EngineInterface } from 'claude-code'

// Fenced code in a reply, drawn as a snippet card: a rounded jade frame, the language in a gold label, and the code
// highlighted with a line-number gutter. Prose between the fences stays the engine's own Markdown. A fence still open at
// the end of the text (a reply that is streaming) is drawn as code too, so a block never flickers from prose to card.

const FENCE = /^\s*```\s*([\w+#.-]*)\s*$/
const FRAME_COLOR = '#5fd0ff'
const LABEL_COLOR = '#f6cf6a'
const HINT_COLOR = '#94adc0'
const FALLBACK_LABEL = 'code'
const COPY_LABEL = '⧉ Copy'
const COPIED_TOAST = 'Code copied to the clipboard'
const COPY_FAILED_TOAST = 'Could not copy: no clipboard is available'

type Part = { kind: 'prose'; text: string } | { kind: 'code'; text: string; language: string }

/** Splits reply markdown into prose and fenced code, in order. */
export const splitReply = (text: string): Part[] => {
  const parts: Part[] = []
  let lines: string[] = []
  let language: string | undefined

  const flush = (): void => {
    const joined = lines.join('\n')

    if (language !== undefined) {
      parts.push({ kind: 'code', text: joined, language })
    } else if (joined.trim() !== '') {
      parts.push({ kind: 'prose', text: joined })
    }
    lines = []
  }

  for (const line of text.split('\n')) {
    const fence = FENCE.exec(line)

    if (fence === null) {
      lines.push(line)
    } else if (language === undefined) {
      flush()
      language = fence[1] ?? ''
    } else {
      flush()
      language = undefined
    }
  }
  flush()

  return parts
}

export const hasFence = (text: string): boolean => text.split('\n').some(line => FENCE.test(line))

/** Puts one code block on the clipboard and says so; the toast says when no clipboard took it. */
async function copyCode($: Pick<EngineInterface, 'ui'>, source: string, surface: string): Promise<void> {
  const result = await $.ui.copy({ text: source, surface: surface as 'terminal' })

  $.ui.toast(result.isCopied ? COPIED_TOAST : COPY_FAILED_TOAST)
}

/** The reply as prose and snippet cards, indented to sit under the reply's bullet. */
export function snippetBody($: Pick<EngineInterface, 'ui'>, e: Parameters<EngineInterface['ui']['resolve']>[0], text: string, isFirst: boolean) {
  const { Box, Button, Code, Markdown, Text } = $.ui.resolve(e)
  const parts = splitReply(text)

  const card = (part: Extract<Part, { kind: 'code' }>, index: number) => (
    <Box key={`code-${index}`} borderStyle="round" borderColor={FRAME_COLOR} paddingX={1} flexDirection="column">
      <Box flexDirection="row">
        <Text color={LABEL_COLOR} weight="bold">
          ◈ {part.language === '' ? FALLBACK_LABEL : part.language} <Text color={HINT_COLOR}>· {part.text.split('\n').length} lines</Text>
        </Text>
        <Box flexGrow={1} />
        <Button key={`copy-${index}`} label={COPY_LABEL} onPress={press => copyCode($, part.text, press.surface)} />
      </Box>
      <Code source={part.text} language={part.language === '' ? undefined : part.language} startLine={1} />
    </Box>
  )
  const column = (
    <Box flexDirection="column">
      {parts.map((part, index) => (part.kind === 'code' ? card(part, index) : <Markdown key={`prose-${index}`} text={part.text} />))}
    </Box>
  )

  return isFirst ? (
    <Box flexDirection="row">
      <Text color={LABEL_COLOR}>● </Text>
      {column}
    </Box>
  ) : (
    <Box paddingLeft={2}>{column}</Box>
  )
}
