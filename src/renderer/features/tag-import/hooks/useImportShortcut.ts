import { useEffect, useEffectEvent } from 'react'

export function useImportShortcut(busy: boolean, show: () => void) {
  const shortcut = useEffectEvent((event: KeyboardEvent) => {
    const isShortcut = (event.metaKey || event.ctrlKey) && event.code === 'KeyI'

    if (!isShortcut || busy || document.querySelector('dialog[open]')) {
      return
    }

    event.preventDefault()
    show()
  })

  useEffect(() => {
    document.addEventListener('keydown', shortcut)

    return () => document.removeEventListener('keydown', shortcut)
  }, [])
}
