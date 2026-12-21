import { X } from 'lucide-react'

import { t } from '@/shared/i18n'

import { Button } from '../Button'
import { useDialog } from './hooks/useDialog'
import { Actions, Body, Container, Head } from './ModalStyles'
import type { ModalProps } from './types'

export function Modal(props: ModalProps) {
  const { dialog, id, dismiss } = useDialog(props)

  return (
    <Container
      ref={dialog}
      aria-labelledby={id}
      onCancel={dismiss}
    >
      <Head>
        <h2 id={id}>{props.title}</h2>
        <Button
          size="sm"
          variant="ghost"
          iconOnly
          aria-label={t.close}
          disabled={props.locked}
          onClick={dismiss}
        >
          <X />
        </Button>
      </Head>
      <Body>{props.children}</Body>
      {Boolean(props.footer) && <Actions>{props.footer}</Actions>}
    </Container>
  )
}
