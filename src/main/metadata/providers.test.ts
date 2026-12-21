import { describe, expect, it } from 'vitest'

import { metadataErrors } from './constants'
import { parseLink } from './links'
import { parseBandcamp, parseSoundCloud } from './providers'

describe('shared links', () => {
  it.each([
    ['Listen now! (http://m.soundcloud.com/u/song?si=q#t=150)', 'https://soundcloud.com/u/song'],
    ['www.soundcloud.com/u/song/comments', 'https://soundcloud.com/u/song'],
    [
      'soundcloud.com/u/song/s-123?si=1&secret_token=s-123',
      'https://soundcloud.com/u/song/s-123?secret_token=s-123',
    ],
    ['soundcloud.com/u/sets/comments/', 'https://soundcloud.com/u/sets/comments'],
    ['snd.sc/abc', 'https://snd.sc/abc'],
    ['on.soundcloud.com/abc', 'https://on.soundcloud.com/abc'],
    ['label.bandcamp.com/track/name?from=user', 'https://label.bandcamp.com/track/name'],
    ['label.bandcamp.com/album/name#123', 'https://label.bandcamp.com/album/name'],
  ])('normalizes %s', (input, expected) => {
    expect(parseLink(input).href).toBe(expected)
  })

  it.each([
    '',
    'file:///etc/hosts',
    'ftp://soundcloud.com/u/song',
    'https://soundcloud.com.example/u/song',
    'https://user:pass@soundcloud.com/u/song',
    'https://soundcloud.com:8080/u/song',
    'https://127.0.0.1/track/song',
    'https://soundcloud.com/u/song%2Ftrack',
    'soundcloud.com/u/',
    'soundcloud.com/u/sets',
    'snd.sc',
    'https://soundcloud.com/u/song https://soundcloud.com/u/two',
    'label.bandcamp.com/music',
    'label.bandcamp.com/album/foo/bar',
    'https://notbandcamp.com/track/song',
  ])('rejects %s', (input) => {
    expect(() => parseLink(input)).toThrow()
  })

  it.each(['soundcloud.com/u/sets/mix', 'label.bandcamp.com/track/one'])(
    'cannot download %s',
    (input) => {
      expect(() => parseLink(input, true)).toThrow(metadataErrors.track)
    },
  )
})

describe('SoundCloud oEmbed', () => {
  function embed(path: string, title: string, author?: string) {
    const resource = encodeURIComponent(`https://api.soundcloud.com/${path}`)

    return JSON.stringify({
      html: `<iframe src="https://w.soundcloud.com/player/?visual=true&amp;url=${
        resource
      }"></iframe>`,
      title,
      author_name: author,
    })
  }

  it('uses the guest for a podcast with the series > artist convention', () => {
    expect(
      parseSoundCloud(embed('tracks/123', 'Utro podcast > Valentina Kovalenko by Utro', 'Utro')),
    ).toEqual({
      kind: 'track',
      title: 'Utro podcast',
      artist: 'Valentina Kovalenko',
      image: '',
    })
  })

  it.each([
    [
      'Denev - Arupa Music Podcast #047 by Arupa Music',
      'Arupa Music',
      'Denev',
      'Arupa Music Podcast #047',
    ],
    ['DJ-K – Day by Day - Original Mix.flac', 'Label', 'DJ-K', 'Day by Day - Original Mix'],
    ['Guest — Episode #12 by Station', undefined, 'Guest', 'Episode #12'],
    ['Self-Titled', 'Artist', 'Artist', 'Self-Titled'],
    ['Song - Radio Edit', 'Artist', 'Artist', 'Song - Radio Edit'],
    ['Show - Ep 2 > Guest by Label', 'Label', 'Guest', 'Show - Ep 2'],
  ])('resolves SoundCloud credits for %s', (label, uploader, artist, title) => {
    expect(parseSoundCloud(embed('tracks/123', label, uploader))).toMatchObject({ artist, title })
  })

  it('strips only a matching author suffix and a trailing extension', () => {
    expect(parseSoundCloud(embed('tracks/123', 'Day by Day.mp3 by Artist'))).toMatchObject({
      title: 'Day by Day',
      artist: 'Artist',
    })
    expect(parseSoundCloud(embed('tracks/123', 'Day by Day', 'Artist'))).toMatchObject({
      title: 'Day by Day',
      artist: 'Artist',
    })
  })

  it('never applies playlist titles to individual tracks', () => {
    expect(parseSoundCloud(embed('playlists/123', 'Set name', 'Owner'))).toEqual({
      kind: 'playlist',
      title: '',
      artist: '',
      image: '',
    })
    expect(() => parseSoundCloud(embed('users/123', 'Owner'))).toThrow()
  })
})

describe('Bandcamp structured data', () => {
  function page(value: unknown) {
    return (
      `<script type="application/ld+json">broken</script>` +
      `<script defer type="application/ld+json">${JSON.stringify(value)}</script>`
    )
  }

  it('reads the recording, artist and image from a JSON-LD graph', () => {
    const data = {
      '@type': 'MusicRecording',
      name: 'Песня.flac',
      byArtist: { name: 'Артист' },
      image: 'art',
    }
    expect(parseBandcamp(page({ '@graph': [{ '@type': 'WebPage' }, data] }))).toEqual({
      kind: 'track',
      title: 'Песня',
      artist: 'Артист',
      image: 'art',
    })
  })

  it('uses the recording on single-track albums and preserves titles on multi-track albums', () => {
    const data = {
      '@type': 'MusicAlbum',
      name: 'Album',
      byArtist: { name: 'Label' },
      image: 'art',
    }
    const single = { item: { name: 'Song', byArtist: { name: 'Musician' } } }
    const track = { itemListElement: [single] }
    expect(parseBandcamp(page({ ...data, track }))).toEqual({
      kind: 'album',
      title: 'Song',
      artist: 'Musician',
      image: 'art',
    })
    track.itemListElement.push(single)
    expect(parseBandcamp(page({ ...data, track }))).toEqual({
      kind: 'album',
      title: '',
      artist: 'Label',
      image: 'art',
    })
  })
})
