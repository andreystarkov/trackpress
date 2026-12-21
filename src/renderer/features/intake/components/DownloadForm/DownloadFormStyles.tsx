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
  input {
    padding-left: ${({ theme }) => theme.space(42)};
  }
`
