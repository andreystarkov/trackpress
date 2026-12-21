import { duration, trackName, useSelection } from '@/entities/library'

export function usePreview() {
  const selected = useSelection()
  const track = selected[0]

  return {
    multiple: selected.length > 1,
    cover: track.cover,
    name: trackName(track),
    time: duration(track.duration),
  }
}
