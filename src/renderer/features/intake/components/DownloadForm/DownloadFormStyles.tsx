import styled from '@emotion/styled'

export const Form = styled.form`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(8)};
  width: 100%;
`
export const Input = styled.div`
  flex: 1;
  min-width: 0;
  position: relative;
  display: flex;
  align-items: center;
  svg {
    position: absolute;
    left: ${({ theme }) => theme.space(14)};
    width: ${({ theme }) => theme.size(19)};
    color: ${({ theme }) => theme.colors.muted};
    pointer-events: none;
  }
  textarea {
    resize: none;
    width: 100%;
    min-width: 0;
    min-height: ${({ theme }) => theme.control.lg.height};
    padding: ${({ theme }) => theme.space(10)} ${({ theme }) => theme.space(12)}
      ${({ theme }) => theme.space(10)} ${({ theme }) => theme.space(42)};
    border: ${({ theme }) => theme.border.thin} solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    font-size: ${({ theme }) => theme.control.lg.fontSize};
    line-height: ${({ theme }) => theme.font.line.normal};
    white-space: pre;
    scrollbar-width: none;
    &::placeholder {
      color: ${({ theme }) => theme.colors.muted};
    }
    &:focus {
      border-color: ${({ theme }) => theme.colors.accent};
      box-shadow: ${({ theme }) => theme.shadow.focus};
      outline: none;
    }
  }
`
