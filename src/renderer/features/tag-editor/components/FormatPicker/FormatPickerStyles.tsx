import styled from '@emotion/styled'

export const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space(12)};
  padding-block: ${({ theme }) => theme.space(18)};
  margin-block: ${({ theme }) => theme.space(22)} ${({ theme }) => theme.space(18)};
  border-block: ${({ theme }) => theme.border.thin} solid ${({ theme }) => theme.colors.divider};
`
export const Heading = styled.h3`
  font-weight: ${({ theme }) => theme.font.weight.semibold};
  font-size: ${({ theme }) => theme.font.size.md};
`
export const Hint = styled.p`
  margin-top: ${({ theme }) => theme.space(4)};
  font-size: ${({ theme }) => theme.font.size.sm};
  color: ${({ theme }) => theme.colors.secondary};
`
export const Options = styled.div`
  display: flex;
  background: ${({ theme }) => theme.colors.hover};
  padding: ${({ theme }) => theme.space(3)};
  border-radius: ${({ theme }) => theme.radius.md};
`
export const Option = styled.button`
  flex: 1;
  border: none;
  height: ${({ theme }) => theme.control.sm.height};
  min-width: ${({ theme }) => theme.size(65)};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: transparent;
  font-size: ${({ theme }) => theme.font.size.sm};
  font-weight: ${({ theme }) => theme.font.weight.semibold};
  color: ${({ theme }) => theme.colors.secondary};
  transition:
    background ${({ theme }) => theme.motion.normal} ${({ theme }) => theme.motion.ease},
    color ${({ theme }) => theme.motion.normal} ${({ theme }) => theme.motion.ease};
  &:enabled:hover {
    color: ${({ theme }) => theme.colors.accent};
  }
  &[aria-pressed='true'] {
    background: ${({ theme }) => theme.colors.raised};
    box-shadow: ${({ theme }) => theme.shadow.sm};
    color: ${({ theme }) => theme.colors.accent};
  }
`
export const Lock = styled.span`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(6)};
  font-weight: ${({ theme }) => theme.font.weight.semibold};
  svg {
    width: ${({ theme }) => theme.size(14)};
    color: ${({ theme }) => theme.colors.secondary};
  }
`
