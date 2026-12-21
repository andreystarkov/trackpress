import styled from '@emotion/styled'

export const Form = styled.form`
  display: flex;
  gap: ${({ theme }) => theme.space(8)};
  margin-top: ${({ theme }) => theme.space(18)};
`
export const Field = styled.div`
  display: flex;
  align-items: center;
  position: relative;
  flex: 1;
  min-width: 0;
  svg {
    position: absolute;
    left: ${({ theme }) => theme.space(12)};
    width: ${({ theme }) => theme.size(16)};
    color: ${({ theme }) => theme.colors.muted};
    pointer-events: none;
  }
  input {
    padding-left: ${({ theme }) => theme.space(36)};
  }
`
