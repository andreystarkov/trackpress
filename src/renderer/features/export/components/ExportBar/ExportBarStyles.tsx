import styled from '@emotion/styled'

export const Bar = styled.footer`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  gap: ${({ theme }) => theme.space(12)};
  height: ${({ theme }) => theme.size(70)};
  padding: 0 ${({ theme }) => theme.space(24)};
  background: ${({ theme }) => theme.colors.surface};
  border-top: ${({ theme }) => theme.border.thin} solid ${({ theme }) => theme.colors.divider};
`
export const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(10)};
`
export const Originals = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(7)};
  color: ${({ theme }) => theme.colors.secondary};
  font-size: ${({ theme }) => theme.font.size.sm};
  svg {
    width: ${({ theme }) => theme.size(16)};
  }
`
export const Ready = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space(10)};
  align-items: center;
`
export const Handle = styled.button`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(8)};
  text-align: left;
  padding: ${({ theme }) => theme.space(5)} ${({ theme }) => theme.space(14)}
    ${({ theme }) => theme.space(5)} ${({ theme }) => theme.space(7)};
  background: ${({ theme }) => theme.colors.successSoft};
  color: ${({ theme }) => theme.colors.success};
  border-radius: ${({ theme }) => theme.radius.md};
  border: none;
  &:enabled {
    cursor: grab;
  }
  &:active {
    cursor: grabbing;
  }
  &:hover {
    box-shadow: ${({ theme }) => theme.shadow.sm};
  }
  svg {
    width: ${({ theme }) => theme.size(16)};
  }
  span {
    display: grid;
  }
  small {
    font-size: ${({ theme }) => theme.font.size.xs};
  }
`
