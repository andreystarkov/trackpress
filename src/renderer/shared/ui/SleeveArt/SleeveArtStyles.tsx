import styled from '@emotion/styled'

export const Artwork = styled.svg`
  display: block;
  width: ${({ theme }) => theme.artwork.sleeveWidth};
  max-width: 100%;
  height: auto;
  overflow: visible;
  pointer-events: none;
  user-select: none;
`

const Layer = styled.g`
  transform-box: fill-box;
  transform-origin: center;

  @media (prefers-reduced-motion: no-preference) {
    transition: transform ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.spring};
  }
`

export const Disc = styled(Layer)<{ $active: boolean }>`
  filter: ${({ theme }) => theme.shadow.disc};
  transform: ${({ theme, $active }) => ($active ? theme.artwork.motion.disc : 'none')};
`

export const Sleeve = styled(Layer)<{ $active: boolean }>`
  filter: ${({ theme }) => theme.shadow.sleeve};
  transform: ${({ theme, $active }) => ($active ? theme.artwork.motion.sleeve : 'none')};
`
