import { memo, useId } from 'react'

import { useTheme } from '../../theme'
import { brandRows, brandWave } from '../constants'
import { grooveRadii, trackBreaks, waveLines } from './constants'
import { Artwork, Disc, Sleeve } from './SleeveArtStyles'
import type { SleeveArtProps } from './types'

function VinylGradients({ id }: { id: string }) {
  const { artwork: ink } = useTheme()

  return (
    <>
      <linearGradient
        id={`${id}-vinyl`}
        x1="20%"
        x2="80%"
        y1="0%"
        y2="100%"
      >
        <stop stopColor={ink.black} />
        <stop
          offset="0.22"
          stopColor={ink.lead}
        />
        <stop
          offset="0.48"
          stopColor={ink.black}
        />
        <stop
          offset="0.78"
          stopColor={ink.vinyl}
        />
        <stop
          offset="1"
          stopColor={ink.slate}
        />
      </linearGradient>
      <linearGradient
        id={`${id}-glint`}
        x1="0%"
        x2="100%"
        y1="73%"
        y2="27%"
      >
        <stop
          stopColor={ink.reflection}
          stopOpacity="0"
        />
        <stop
          offset="0.45"
          stopColor={ink.reflection}
          stopOpacity="0.05"
        />
        <stop
          offset="0.52"
          stopColor={ink.reflection}
          stopOpacity="0.22"
        />
        <stop
          offset="0.61"
          stopColor={ink.reflection}
          stopOpacity="0.04"
        />
        <stop
          offset="1"
          stopColor={ink.reflection}
          stopOpacity="0"
        />
      </linearGradient>
    </>
  )
}

function SleeveGradients({ id }: { id: string }) {
  const { artwork: ink } = useTheme()

  return (
    <>
      <linearGradient
        id={`${id}-blue`}
        x1="0%"
        x2="77%"
        y1="0%"
        y2="100%"
      >
        <stop stopColor={ink.sky} />
        <stop
          offset="0.36"
          stopColor={ink.electric}
        />
        <stop
          offset="0.71"
          stopColor={ink.cobalt}
        />
        <stop
          offset="1"
          stopColor={ink.indigo}
        />
      </linearGradient>
      <linearGradient
        id={`${id}-print`}
        x1="78"
        x2="56"
        y1="42"
        y2="135"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor={ink.paper} />
        <stop
          offset="0.32"
          stopColor={ink.ice}
        />
        <stop
          offset="0.65"
          stopColor={ink.aqua}
        />
        <stop
          offset="1"
          stopColor={ink.sky}
        />
      </linearGradient>
      <clipPath id={`${id}-edge`}>
        <rect
          width="146"
          height="146"
          rx="4"
        />
      </clipPath>
    </>
  )
}

function RecordLabel() {
  const { artwork: ink } = useTheme()

  return (
    <>
      <circle
        r="26"
        fill={ink.vinyl}
        stroke={ink.lead}
      />
      <circle
        r="23"
        fill={ink.electric}
        stroke={ink.midnight}
      />
      <circle
        r="20"
        fill="none"
        stroke={ink.aqua}
        strokeWidth="0.55"
      />
      <circle
        r="15"
        fill={ink.cobalt}
      />
      <circle
        r="4"
        fill={ink.black}
      />
      <circle
        r="2.6"
        cy="0.5"
        fill={ink.paper}
      />
    </>
  )
}

function VinylRecord({ id }: { id: string }) {
  const { artwork: ink } = useTheme()

  return (
    <g transform="translate(186 94)">
      <circle
        r="77"
        fill={ink.black}
        stroke={ink.lead}
      />
      <circle
        r="75"
        fill={`url(#${id}-vinyl)`}
        stroke={ink.slate}
        strokeWidth="0.7"
      />
      <g
        fill="none"
        stroke={ink.groove}
        strokeWidth="0.4"
        strokeOpacity="0.36"
      >
        {grooveRadii.map((r) => (
          <circle
            key={r}
            r={r}
          />
        ))}
      </g>
      <g
        fill="none"
        stroke={ink.black}
        strokeWidth="1.25"
        strokeOpacity="0.86"
      >
        {trackBreaks.map((r) => (
          <circle
            key={r}
            r={r}
          />
        ))}
      </g>
      <circle
        r="75"
        fill={`url(#${id}-glint)`}
      />

      <RecordLabel />
    </g>
  )
}

function AlbumSleeve({ id }: { id: string }) {
  const { artwork: ink } = useTheme()

  return (
    <g transform="translate(28 19) rotate(-9 73 73)">
      <rect
        y="1.5"
        width="146"
        height="146"
        rx="4"
        fill={ink.midnight}
      />
      <g clipPath={`url(#${id}-edge)`}>
        <rect
          width="146"
          height="146"
          fill={`url(#${id}-blue)`}
        />
        <g
          stroke={`url(#${id}-print)`}
          fill="none"
        >
          {waveLines.map(({ path, weight }) => (
            <path
              key={path}
              d={path}
              strokeWidth={weight}
            />
          ))}
        </g>
        <g
          transform="translate(7 6) scale(0.52)"
          fill="none"
          stroke={ink.paper}
          strokeLinecap="round"
          strokeWidth="4.8"
        >
          {brandRows.map((y) => (
            <path
              key={y}
              d={brandWave}
              transform={`translate(0 ${y})`}
            />
          ))}
        </g>
        <rect
          width="146"
          height="146"
          rx="4"
          fill="none"
          stroke={ink.ice}
          strokeOpacity="0.6"
        />
        <path
          d="M2 0V146"
          stroke={ink.indigo}
          strokeOpacity="0.48"
        />
        <path
          d="M3 0V146"
          stroke={ink.ice}
          strokeOpacity="0.4"
        />
      </g>
    </g>
  )
}

export const SleeveArt = memo(function SleeveArt({ active = false, className }: SleeveArtProps) {
  const id = useId()

  return (
    <Artwork
      viewBox="0 0 280 184"
      className={className}
      aria-hidden
    >
      <defs>
        <VinylGradients id={id} />
        <SleeveGradients id={id} />
      </defs>
      <Disc $active={active}>
        <VinylRecord id={id} />
      </Disc>
      <Sleeve $active={active}>
        <AlbumSleeve id={id} />
      </Sleeve>
    </Artwork>
  )
})
