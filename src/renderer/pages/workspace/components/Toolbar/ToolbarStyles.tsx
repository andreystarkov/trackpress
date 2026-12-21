import styled from '@emotion/styled'

export const Header = styled.header`
  -webkit-app-region: drag;
  user-select: none;
  height: ${({ theme }) => theme.size(60)};
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${({ theme }) => theme.space(16)};
  padding: 0 ${({ theme }) => theme.space(22)};
  &[data-mac='true'] {
    padding-left: ${({ theme }) => theme.space(94)};
  }
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: ${({ theme }) => theme.border.thin} solid ${({ theme }) => theme.colors.divider};
  dialog {
    -webkit-app-region: no-drag;
  }
`
export const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(9)};
  font-size: ${({ theme }) => theme.font.size.xl};
  font-weight: ${({ theme }) => theme.font.weight.bold};
  letter-spacing: ${({ theme }) => theme.font.tracking.display};
`
export const Group = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(9)};
  -webkit-app-region: no-drag;
`
export const Line = styled.div`
  height: ${({ theme }) => theme.size(22)};
  width: ${({ theme }) => theme.border.thin};
  background: ${({ theme }) => theme.colors.divider};
  margin: 0 ${({ theme }) => theme.space(6)};
`
export const Toggle = styled.div`
  display: flex;
  padding: ${({ theme }) => theme.space(3)};
  background: ${({ theme }) => theme.colors.subtle};
  border-radius: ${({ theme }) => theme.radius.md};
  gap: ${({ theme }) => theme.space(1)};
`
export const Mode = styled.button`
  border: none;
  width: ${({ theme }) => theme.size(32)};
  height: ${({ theme }) => theme.size(26)};
  background: transparent;
  color: ${({ theme }) => theme.colors.muted};
  border-radius: ${({ theme }) => theme.radius.sm};
  display: grid;
  place-items: center;
  transition:
    background ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.ease},
    color ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.ease};
  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
  &[aria-pressed='true'] {
    color: ${({ theme }) => theme.colors.accent};
    background: ${({ theme }) => theme.colors.raised};
    box-shadow: ${({ theme }) => theme.shadow.sm};
  }
  svg {
    width: ${({ theme }) => theme.size(15)};
    height: ${({ theme }) => theme.size(15)};
  }
`
