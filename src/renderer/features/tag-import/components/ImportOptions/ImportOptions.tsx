import { Files, SlidersHorizontal } from 'lucide-react'

import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui'
import { Modal } from '@/shared/ui/Modal'

import { useImportOptions } from '../../hooks/useImportOptions'
import { fieldNames } from '../../model/constants'
import { Body, Choices, Links, Pairs, Row, Switch, Text, Warning } from './ImportOptionsStyles'

type OptionsProps = { state: ReturnType<typeof useImportOptions> }

function ImportActions({ state }: OptionsProps) {
  if (state.job) {
    return (
      <>
        <Text>
          {state.job.label} · {state.job.index + 1}/{state.job.total}
        </Text>
        <Button
          disabled={state.job.stopping}
          onClick={state.cancel}
        >
          {t.cancel}
        </Button>
      </>
    )
  }

  return (
    <>
      <Button onClick={state.close}>{t.cancel}</Button>
      <Button
        variant="primary"
        disabled={!state.enabled}
        onClick={state.apply}
      >
        {t.apply}
      </Button>
    </>
  )
}

function ImportSources({ state }: OptionsProps) {
  return (
    <>
      <Switch>
        {state.tabs.map((tab) => (
          <Button
            key={tab.type}
            disabled={state.busy}
            aria-pressed={tab.active}
            variant={tab.variant}
            onClick={tab.select}
          >
            {t[tab.type]}
          </Button>
        ))}
      </Switch>
      {state.mode === 'links' ? (
        <Links
          value={state.input}
          disabled={state.busy}
          rows={3}
          aria-label={t.links}
          spellCheck={false}
          placeholder={t.lines}
          onChange={state.change}
        />
      ) : (
        <Button
          disabled={state.busy}
          onClick={state.choose}
        >
          <Files />
          {t.chooseSources} {state.donors.length || ''}
        </Button>
      )}
    </>
  )
}

export function ImportOptions() {
  const state = useImportOptions()

  return (
    <>
      <Button
        disabled={state.busy}
        size="sm"
        onClick={state.show}
      >
        <SlidersHorizontal />
        {t.options}
      </Button>
      {state.open && (
        <Modal
          title={t.importTitle}
          locked={state.busy}
          footer={<ImportActions state={state} />}
          onClose={state.close}
        >
          <Body>
            <Text>{t.importHint}</Text>
            <ImportSources state={state} />
            {state.mismatch && <Warning>{t.countMismatch}</Warning>}
            {state.pairs.length > 0 && (
              <div>
                <strong>{t.match}</strong>
                <Pairs>
                  {state.pairs.map((pair) => (
                    <li key={pair.id}>
                      <span title={pair.name}>{pair.name}</span>←
                      <span title={pair.source}>{pair.source}</span>
                    </li>
                  ))}
                </Pairs>
              </div>
            )}
            <Choices>
              <strong>{t.fields}</strong>
              <Row>
                {fieldNames.map((key) => (
                  <label key={key}>
                    <input
                      type="checkbox"
                      checked={state.fields[key]}
                      disabled={state.busy}
                      onChange={state.toggle(key)}
                    />
                    {t[key]}
                  </label>
                ))}
              </Row>
            </Choices>
            <Text>{t.commentsKept}</Text>
            {state.notice?.kind === 'error' && (
              <Warning role="alert">{state.notice.message}</Warning>
            )}
          </Body>
        </Modal>
      )}
    </>
  )
}
