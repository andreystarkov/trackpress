import type { ReactNode } from 'react'

export type ModalProps = {
  title: string
  children: ReactNode
  footer?: ReactNode
  onClose: () => void
  locked?: boolean
}
