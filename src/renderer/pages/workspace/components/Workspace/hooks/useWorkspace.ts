import { selectCount, useLibrary } from '@/entities/library'
import { useIntake } from '@/features/intake'

export function useWorkspace() {
  const count = useLibrary(selectCount)
  const intake = useIntake()

  return { ...intake, loaded: count > 0 }
}
