import styled from '@emotion/styled'

export const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: ${({ theme }) => theme.space(9)};
  h3 {
    font-size: ${({ theme }) => theme.font.size.md};
    font-weight: ${({ theme }) => theme.font.weight.semibold};
  }
  span {
    font-size: ${({ theme }) => theme.font.size.sm};
    color: ${({ theme }) => theme.colors.muted};
  }
`
export const Bubble = styled.div`
  display: flex;
  align-items: center;
  background: ${({ theme }) => theme.colors.accentSoft};
  border-radius: ${({ theme }) => theme.radius.lg};
  padding: ${({ theme }) => theme.space(12)} ${({ theme }) => theme.space(16)};
  gap: ${({ theme }) => theme.space(13)};
`
export const Disk = styled.div`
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
export const Label = styled.div`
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
