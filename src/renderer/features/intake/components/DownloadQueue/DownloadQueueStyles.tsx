import styled from '@emotion/styled'

export const Drawer = styled.details`
  flex: none;
  border-top: ${({ theme }) => theme.border.thin} solid ${({ theme }) => theme.colors.divider};
  background: ${({ theme }) => theme.colors.subtle};
  font-size: ${({ theme }) => theme.font.size.sm};
  summary {
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.space(9)};
    padding: ${({ theme }) => theme.space(9)} ${({ theme }) => theme.space(20)};
    color: ${({ theme }) => theme.colors.accent};
    svg {
      width: ${({ theme }) => theme.size(16)};
      height: ${({ theme }) => theme.size(16)};
    }
    svg:last-child {
      margin-left: auto;
    }
  }
  &:not([open]) summary svg:last-child {
    transform: rotate(180deg);
  }
`

export const Items = styled.ul`
  list-style: none;
  max-height: min(18vh, ${({ theme }) => theme.size(114)});
  overflow: auto;
  padding: 0 ${({ theme }) => theme.space(20)} ${({ theme }) => theme.space(6)};
`

export const Row = styled.li`
  display: flex;
  align-items: center;
  min-height: ${({ theme }) => theme.size(38)};
  gap: ${({ theme }) => theme.space(10)};
  strong {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-weight: ${({ theme }) => theme.font.weight.medium};
  }
  progress {
    width: 20vw;
    accent-color: ${({ theme }) => theme.colors.accent};
  }
`

export const Caption = styled.span`
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.colors.secondary};
  max-width: 48%;
  overflow-wrap: anywhere;
  [data-status='failed'] & {
    color: ${({ theme }) => theme.colors.danger};
  }
`
