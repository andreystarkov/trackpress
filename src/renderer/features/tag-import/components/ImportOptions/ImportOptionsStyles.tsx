import styled from '@emotion/styled'

export const Body = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${({ theme }) => theme.space(15)};
`
export const Text = styled.p`
  color: ${({ theme }) => theme.colors.secondary};
  align-self: center;
  line-height: ${({ theme }) => theme.font.line.relaxed};
`
export const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(20)};
  label {
    display: flex;
    gap: ${({ theme }) => theme.space(7)};
    align-items: center;
    cursor: pointer;
  }
  input {
    margin: 0;
    width: ${({ theme }) => theme.size(16)};
    height: ${({ theme }) => theme.size(16)};
  }
`
export const Switch = styled.div`
  display: flex;
  padding: ${({ theme }) => theme.space(3)};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.subtle};
  button {
    flex: 1;
  }
  button[aria-pressed='true'] {
    color: ${({ theme }) => theme.colors.accent};
  }
`
export const Choices = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space(10)};
`
export const Links = styled.textarea`
  width: 100%;
  resize: vertical;
  min-height: ${({ theme }) => theme.size(76)};
  max-height: 24vh;
  padding: ${({ theme }) => theme.space(10)};
  line-height: ${({ theme }) => theme.font.line.relaxed};
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radius.md};
  border: ${({ theme }) => theme.border.thin} solid ${({ theme }) => theme.colors.border};
  &::placeholder {
    color: ${({ theme }) => theme.colors.muted};
  }
`
export const Pairs = styled.ul`
  list-style: none;
  padding: 0;
  margin-top: ${({ theme }) => theme.space(7)};
  max-height: ${({ theme }) => theme.size(116)};
  overflow: auto;
  li {
    padding-block: ${({ theme }) => theme.space(5)};
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: ${({ theme }) => theme.space(10)};
    font-size: ${({ theme }) => theme.font.size.sm};
    color: ${({ theme }) => theme.colors.secondary};
  }
  span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }
`
export const Warning = styled.p`
  color: ${({ theme }) => theme.colors.danger};
  overflow-wrap: anywhere;
`
