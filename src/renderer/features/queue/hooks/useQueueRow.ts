import { useLibrary } from '@/entities/library'

import { describeTrack } from '../components/QueueRow/utils'

export function useQueueRow(id: string) {
  const track = useLibrary((state) => state.tracks[id])

  return describeTrack(track)
}
