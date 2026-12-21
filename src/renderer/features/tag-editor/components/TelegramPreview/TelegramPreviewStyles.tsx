import styled from '@emotion/styled'

export const Header = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(8)};
  margin-bottom: ${({ theme }) => theme.space(9)};
  h3 {
    margin-right: auto;
    font-size: ${({ theme }) => theme.font.size.md};
    font-weight: ${({ theme }) => theme.font.weight.semibold};
  }
  span {
    font-size: ${({ theme }) => theme.font.size.sm};
    color: ${({ theme }) => theme.colors.muted};
  }
`
export const Bubble = styled.div`
  background: ${({ theme }) => theme.colors.accentSoft};
  border-radius: ${({ theme }) => theme.radius.lg};
  overflow: hidden;
  &[data-inline] {
    max-height: ${({ theme }) => theme.size(204)};
    overflow-y: auto;
    scrollbar-width: thin;
  }
`
export const Song = styled.button`
  display: flex;
  align-items: center;
  color: inherit;
  background: transparent;
  border: none;
  outline-offset: -2px;
  width: 100%;
  text-align: left;
  padding: ${({ theme }) => theme.space(10)} ${({ theme }) => theme.space(16)};
  gap: ${({ theme }) => theme.space(13)};
  &:enabled:hover {
    background: ${({ theme }) => theme.colors.hover};
  }
`
export const Disk = styled.span`
  width: ${({ theme }) => theme.size(48)};
  height: ${({ theme }) => theme.size(48)};
  flex-shrink: 0;
  border-radius: ${({ theme }) => theme.radius.round};
  overflow: hidden;
  background: ${({ theme }) => theme.colors.accent};
  display: grid;
  place-items: center;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  svg {
    width: ${({ theme }) => theme.size(19)};
    color: ${({ theme }) => theme.colors.onAccent};
    fill: currentColor;
  }
`
export const Label = styled.span`
  min-width: 0;
  display: grid;
  gap: ${({ theme }) => theme.space(2)};
  strong {
    font-size: ${({ theme }) => theme.font.size.lg};
    font-weight: ${({ theme }) => theme.font.weight.semibold};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  span {
    font-variant-numeric: tabular-nums;
    color: ${({ theme }) => theme.colors.secondary};
  }
`
