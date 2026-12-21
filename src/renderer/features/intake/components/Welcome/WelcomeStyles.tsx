import styled from '@emotion/styled'
import { rgba } from 'polished'

export const Stage = styled.main`
  flex: 1;
  min-height: 0;
  overflow: auto;
  display: flex;
  align-items: center;
  flex-direction: column;
  background:
    radial-gradient(
      ellipse at 50% 30%,
      ${({ theme }) => rgba(theme.colors.accent, 0.055)},
      ${({ theme }) => theme.colors.transparent} 60%
    ),
    ${({ theme }) => theme.colors.surface};
  padding: ${({ theme }) => theme.space(20)} ${({ theme }) => theme.space(30)};
  &[data-dragging='true'] {
    outline: ${({ theme }) => theme.border.thick} dashed ${({ theme }) => theme.colors.accent};
    outline-offset: ${({ theme }) => theme.space(-12)};
  }
`
export const Intro = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  margin: auto;
  padding-bottom: clamp(${({ theme }) => theme.space(8)}, 4vh, ${({ theme }) => theme.space(36)});
  width: min(100%, ${({ theme }) => theme.size(520)});
  text-align: center;
  > svg {
    width: clamp(${({ theme }) => theme.size(172)}, 28vh, ${({ theme }) => theme.size(232)});
  }
`
export const Title = styled.h1`
  margin-top: ${({ theme }) => theme.space(22)};
  font-size: ${({ theme }) => theme.font.size.display};
  font-weight: ${({ theme }) => theme.font.weight.bold};
  letter-spacing: ${({ theme }) => theme.font.tracking.display};
  line-height: ${({ theme }) => theme.font.line.tight};
`
export const Hint = styled.p`
  font-size: ${({ theme }) => theme.font.size.lg};
  line-height: ${({ theme }) => theme.font.line.relaxed};
  color: ${({ theme }) => theme.colors.secondary};
  max-width: ${({ theme }) => theme.size(410)};
  text-wrap: balance;
  margin-top: ${({ theme }) => theme.space(10)};
`
export const Files = styled.div`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space(12)};
  margin-top: ${({ theme }) => theme.space(24)};
  button {
    padding-inline: ${({ theme }) => theme.space(24)};
  }
`
export const Formats = styled.p`
  font-size: ${({ theme }) => theme.font.size.sm};
  color: ${({ theme }) => theme.colors.muted};
`
export const Separator = styled.h2`
  display: flex;
  width: 100%;
  gap: ${({ theme }) => theme.space(16)};
  align-items: center;
  color: ${({ theme }) => theme.colors.secondary};
  font-size: ${({ theme }) => theme.font.size.md};
  font-weight: ${({ theme }) => theme.font.weight.medium};
  margin: clamp(${({ theme }) => theme.space(24)}, 5vh, ${({ theme }) => theme.space(42)}) 0
    ${({ theme }) => theme.space(16)};
  &::after,
  &::before {
    content: '';
    flex: 1;
    height: ${({ theme }) => theme.border.thin};
    background: ${({ theme }) => theme.colors.divider};
  }
`
export const Local = styled.p`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space(6)};
  color: ${({ theme }) => theme.colors.muted};
  font-size: ${({ theme }) => theme.font.size.sm};
  svg {
    width: ${({ theme }) => theme.size(15)};
  }
`
