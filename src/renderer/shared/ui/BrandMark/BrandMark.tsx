import { useTheme } from '../../theme'
import { brandIcon } from '../constants'
import { Tile } from './BrandMarkStyles'
import type { BrandMarkProps } from './types'

export const BrandMark = ({ size, className }: BrandMarkProps) => {
  const { artwork } = useTheme()
  const dimension = size ?? artwork.markSize

  return (
    <Tile
      src={brandIcon}
      alt=""
      width={dimension}
      height={dimension}
      draggable={false}
      className={className}
    />
  )
}
