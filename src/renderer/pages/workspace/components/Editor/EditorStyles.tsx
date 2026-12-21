import styled from '@emotion/styled'

export const Pane = styled.main`
  min-width: 0;
  min-height: 0;
  overflow: auto;
  background: ${({ theme }) => theme.colors.surface};
  padding: clamp(${({ theme }) => theme.space(18)}, 3vh, ${({ theme }) => theme.space(32)})
    clamp(${({ theme }) => theme.space(20)}, 3vw, ${({ theme }) => theme.space(42)});
`
export const Content = styled.div`
  max-width: ${({ theme }) => theme.size(830)};
  margin: 0 auto;
`
export const Title = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space(12)};
  margin-bottom: ${({ theme }) => theme.space(20)};
  h1 {
    font-size: ${({ theme }) => theme.font.size.xl};
    font-weight: ${({ theme }) => theme.font.weight.bold};
    letter-spacing: ${({ theme }) => theme.font.tracking.heading};
  }
`
export const Note = styled.p`
  margin-top: ${({ theme }) => theme.space(3)};
  font-size: ${({ theme }) => theme.font.size.sm};
  color: ${({ theme }) => theme.colors.secondary};
`
