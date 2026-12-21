import { useLibrary } from '@/entities/library'

export function useEditor() {
  const ids = useLibrary((state) => state.selected)

  return { count: ids.length, multiple: ids.length > 1, selection: ids.join(',') }
}
