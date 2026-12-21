import styled from '@emotion/styled'

export const Sidebar = styled.aside`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  min-height: ${({ theme }) => theme.size(0)};
  min-width: ${({ theme }) => theme.size(0)};
  height: 100%;
  background: ${({ theme }) => theme.colors.subtle};
  border-right: ${({ theme }) => theme.border.thin} solid ${({ theme }) => theme.colors.divider};
  user-select: none;
`

export const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space(6)};
  padding: ${({ theme }) => theme.space(16)} ${({ theme }) => theme.space(12)}
    ${({ theme }) => theme.space(12)} ${({ theme }) => theme.space(20)};
`

export const Heading = styled.h2`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(8)};
  font-size: ${({ theme }) => theme.font.size.lg};
  font-weight: ${({ theme }) => theme.font.weight.semibold};
  letter-spacing: ${({ theme }) => theme.font.tracking.heading};
`

export const Count = styled.span`
  font-size: ${({ theme }) => theme.font.size.sm};
  color: ${({ theme }) => theme.colors.secondary};
  background: ${({ theme }) => theme.colors.divider};
  border-radius: ${({ theme }) => theme.radius.round};
  padding: ${({ theme }) => theme.space(1)} ${({ theme }) => theme.space(7)};
  font-variant-numeric: tabular-nums;
`

export const List = styled.ol`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space(3)};
  list-style: none;
  padding: ${({ theme }) => theme.space(2)} ${({ theme }) => theme.space(10)}
    ${({ theme }) => theme.space(12)};
  overflow: auto;
  overscroll-behavior: contain;
  scroll-padding: ${({ theme }) => theme.space(6)};
  scrollbar-width: thin;
  scrollbar-color: ${({ theme }) => theme.colors.disabled}
    ${({ theme }) => theme.colors.transparent};
`

export const Footer = styled(Header)`
  border-top: ${({ theme }) => theme.border.thin} solid ${({ theme }) => theme.colors.divider};
  padding-block: ${({ theme }) => theme.space(10)};
`

export const Selected = styled.span`
  font-size: ${({ theme }) => theme.font.size.sm};
  color: ${({ theme }) => theme.colors.secondary};
  font-weight: ${({ theme }) => theme.font.weight.medium};
  font-variant-numeric: tabular-nums;
`

export const Note = styled.p`
  color: ${({ theme }) => theme.colors.secondary};
  line-height: ${({ theme }) => theme.font.line.relaxed};
`
