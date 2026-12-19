import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Limit } from '../types'

const PANE = 'limity'
const TITLE = 'Limity'
const limits = atom({ plugin: 'limity', key: 'limits' } as const, [], {
  shape: 'limits-1',
})

const NAMES: Record<string, string> = {
  five_hour: '5 godzin',
  seven_day: 'Tydzień',
}

function resetText(iso?: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const days = ['nd', 'pn', 'wt', 'śr', 'cz', 'pt', 'sb']
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `reset ${days[d.getDay()]} ${hh}:${mm}`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'limity',
      description: 'Pokaż panel z pozostałym limitem',
    })
    const usage = await $.session.usage()
    if (usage.rateLimits.length > 0) {
      await update($, limits, () => usage.rateLimits.map(r => ({ ...r })))
    }
    return next(e)
  })

  on('ui.render', { component: 'SessionMode' }, async ($, e, next) => {
    const list = await read($, limits)
    const get = (kind: string) => list.find(l => l.kind === kind)
    const parts: string[] = []
    const five = get('five_hour')
    const week = get('seven_day')
    if (five) parts.push(`5h ${Math.round(100 - five.percentUsed)}%`)
    if (week) parts.push(`tydz. ${Math.round(100 - week.percentUsed)}%`)
    const label = parts.length > 0 ? parts.join(' · ') : 'limity: —'

    const { Box, Text } = $.ui.resolve(e)
    const rest = e.props.modes.join(' & ')

    return (
      <Box flexDirection="row" gap="sm">
        <Text>{label}</Text>
        {rest.length > 0 && <Text dimColor>{rest}</Text>}
      </Box>
    )
  })

  on('command.run', { command: 'limity' }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE })

    return { text: 'Panel limitów otwarty.' }
  })

  on('session.measure', async ($, e, next) => {
    if (e.rateLimits.length > 0) {
      await update($, limits, () => e.rateLimits.map(r => ({ ...r })))
    }

    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const list = (await read($, limits)).filter(l => NAMES[l.kind])
    const isTerminal = e.surface === 'terminal'

    if (list.length === 0) {
      return (
        <Box flexDirection="column">
          <Text dimColor>Brak odczytu. Pojawi się po pierwszej odpowiedzi.</Text>
        </Box>
      )
    }

    const order = ['five_hour', 'seven_day']
    const sorted = [...list].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))

    return (
      <Box flexDirection="column" gap="md">
        {sorted.map((l: Limit) => {
          const used = Math.min(100, Math.max(0, l.percentUsed))
          const left = Math.round(100 - used)
          const color = used >= 90 ? 'error' : used >= 70 ? 'warning' : 'success'
          return (
            <Box key={l.kind} flexDirection="column" gap="xs">
              <Box flexDirection="row" justifyContent="space-between">
                <Text bold>{NAMES[l.kind]}</Text>
                <Text bold color={color}>zostało {left}%</Text>
              </Box>
              <Box
                width="100%"
                height={isTerminal ? 1 : 0.3}
                backgroundColor={isTerminal ? 'userMessageBackground' : 'promptBorder'}
              >
                <Box width={`${Math.round(used)}%`} height={isTerminal ? 1 : 0.3} backgroundColor={color} />
              </Box>
              <Text dimColor>użyte {Math.round(used)}% · {resetText(l.resetsAt)}</Text>
            </Box>
          )
        })}
      </Box>
    )
  })
}
