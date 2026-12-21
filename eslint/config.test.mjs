import assert from 'node:assert/strict'
import { test } from 'node:test'

import { ESLint } from 'eslint'

const eslint = new ESLint({ fix: true })
const storePath = 'src/renderer/entities/library/model/store.ts'
const componentPath = 'src/renderer/app/App.tsx'

async function lint(filePath, code) {
  const [result] = await eslint.lintText(code, { filePath })
  const errors = result.messages.filter((message) => message.fatal || !message.ruleId)

  assert.deepEqual(errors, [])

  return result
}

test('flags whole-store reads, unstable selectors and direct writes by store type', async () => {
  const { messages } = await lint(
    componentPath,
    `
    import { useLibrary as useTracks } from '@/entities/library'
    export function useQueue() {
      useTracks()
      useTracks(state => state)
      useTracks(state => ({ order: state.order }))
      useTracks(state => state.order.map(id => state.tracks[id]))
      useTracks.setState({ order: [] })
    }
  `,
  )

  assert.deepEqual(
    messages
      .filter(({ ruleId }) => ruleId === 'zustand/store-access')
      .map(({ messageId }) => messageId),
    ['wholeStore', 'wholeStore', 'unstableSelector', 'unstableSelector', 'directWrite'],
  )
})

test('accepts narrow subscriptions, useShallow and a store reset in tests', async () => {
  const { messages } = await lint(
    componentPath,
    `
    import { useShallow } from 'zustand/react/shallow'
    import { useLibrary } from '@/entities/library'
    export function useQueue() {
      const count = useLibrary(state => state.order.length)
      const selected = useLibrary(useShallow(state => state.selected.map(id => state.tracks[id])))
      return { count, selected }
    }
  `,
  )
  const reset = await lint(
    storePath.replace('.ts', '.test.ts'),
    `
    import { useLibrary } from './store'
    useLibrary.setState(useLibrary.getInitialState(), true)
  `,
  )

  assert.deepEqual(messages, [])
  assert.deepEqual(reset.messages, [])
})

test('keeps state key order, expands updates and reports branching inside set', async () => {
  const { output, messages } = await lint(
    storePath,
    `
    import { create } from 'zustand'
    export const useTasks = create<{ job: number, done: boolean, start: () => void }>()(set => ({
      job: 0, done: false,
      start: () => set(state => state.done ? { job: 1, done: false } : state),
    }))
  `,
  )

  assert.match(output, /job: 1, done: false/)
  assert.match(output, /done: false,\n\n +start:/)
  assert.deepEqual(
    messages.map(({ ruleId }) => ruleId),
    ['no-restricted-syntax'],
  )
})

test('orders imports and JSX props, preserves side effects and reaches a fixed point', async () => {
  const { output, messages } = await lint(
    componentPath,
    `
    import 'z.css'
    import 'a.css'
    import { t } from '@/shared/i18n'
    import { Download,CloudDownload } from 'lucide-react'
    import { memo } from 'react'
    export const App = memo(function App({busy, link, submit}: {busy:boolean,link:string,submit:()=>void}) {
      return <button onClick={submit} type="button" disabled={!link.trim() || busy}><CloudDownload/><Download/>{t.download}</button>
    })
  `,
  )

  assert.match(output, /'z.css'\nimport 'a.css'/)
  assert.match(
    output,
    /from 'react'\nimport { CloudDownload, Download } from 'lucide-react'\n\nimport/,
  )
  assert.match(output, /type="button"\n +disabled=.+\n +onClick=/)
  assert.deepEqual(
    messages.map(({ ruleId }) => ruleId),
    ['no-restricted-syntax'],
  )
  assert.equal((await lint(componentPath, output)).output, undefined)
})
