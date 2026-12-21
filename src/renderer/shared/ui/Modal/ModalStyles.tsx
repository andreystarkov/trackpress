import styled from '@emotion/styled'

export const Container = styled.dialog`
  width: min(${({ theme }) => theme.size(540)}, 90vw);
  max-height: 90vh;
  border: ${({ theme }) => theme.border.thin} solid ${({ theme }) => theme.colors.border};
  padding: ${({ theme }) => theme.space(0)};
  border-radius: ${({ theme }) => theme.radius.xl};
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.raised};
  box-shadow: ${({ theme }) => theme.shadow.lg};
  &[open] {
    display: flex;
    flex-direction: column;
  }
  &::backdrop {
    background: ${({ theme }) => theme.colors.overlay};
  }
`
export const Head = styled.div`
  padding: ${({ theme }) => theme.space(18)} ${({ theme }) => theme.space(22)}
    ${({ theme }) => theme.space(12)};
  display: flex;
  align-items: center;
  justify-content: space-between;
  h2 {
    font-size: ${({ theme }) => theme.font.size.xl};
    letter-spacing: ${({ theme }) => theme.font.tracking.heading};
  }
`
export const Body = styled.div`
  padding: ${({ theme }) => theme.space(6)} ${({ theme }) => theme.space(22)}
    ${({ theme }) => theme.space(20)};
  overflow: auto;
`
export const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space(8)};
  padding: ${({ theme }) => theme.space(14)} ${({ theme }) => theme.space(22)};
  border-top: ${({ theme }) => theme.border.thin} solid ${({ theme }) => theme.colors.divider};
`
