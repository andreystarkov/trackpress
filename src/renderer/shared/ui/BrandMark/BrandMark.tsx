import { useId } from 'react'

import { useTheme } from '../../theme'
import { brandRows, brandWave } from '../constants'
import { Tile } from './BrandMarkStyles'
import type { BrandMarkProps } from './types'

export const BrandMark = ({ size, className }: BrandMarkProps) => {
  const gradient = useId()
  const { artwork } = useTheme()
  const dimension = size ?? artwork.markSize

  return (
    <Tile
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={dimension}
      height={dimension}
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient
          id={gradient}
          x1="30%"
          y1="0%"
          x2="70%"
          y2="100%"
        >
          <stop stopColor={artwork.sky} />
          <stop
            offset="0.45"
            stopColor={artwork.electric}
          />
          <stop
            offset="1"
            stopColor={artwork.cobalt}
          />
        </linearGradient>
      </defs>
      <path
        d="M32 0C48 0 53 0 58.5 5.5S64 16 64 32S64 53 58.5 58.5S48 64 32 64S11 64 5.5 58.5S0 48 0 32S0 11 5.5 5.5S16 0 32 0Z"
        fill={`url(#${gradient})`}
      />
      <g
        fill="none"
        stroke={artwork.paper}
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
    </Tile>
  )
}
