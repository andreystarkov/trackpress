export const channels = {
  chooseTracks: 'intake:choose',
  drop: 'intake:drop',
  chooseCover: 'tags:cover',
  chooseDonors: 'tags:donors',
  download: 'intake:download',
  cancelDownload: 'intake:cancel-download',
  onDownloadProgress: 'intake:download-progress',
  lookup: 'tags:lookup',
  chooseFolder: 'output:folder',
  exportTrack: 'output:export',
  reveal: 'output:reveal',
  drag: 'output:drag',
  remove: 'tracks:remove',
  cancel: 'job:cancel',
  onProgress: 'job:progress',
  onAdd: 'intake:add',
} as const

export type Reply<T> = { ok: true; value: T } | { ok: false; message: string; cancelled: boolean }
