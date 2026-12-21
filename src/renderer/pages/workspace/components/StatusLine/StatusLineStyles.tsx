import styled from '@emotion/styled'

export const Line = styled.div`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: ${({ theme }) => theme.space(10)};
  min-height: ${({ theme }) => theme.size(42)};
  padding: ${({ theme }) => theme.space(6)} ${({ theme }) => theme.space(20)};
  background: ${({ theme }) => theme.colors.accentSoft};
  color: ${({ theme }) => theme.colors.accent};
  border-top: ${({ theme }) => theme.border.thin} solid ${({ theme }) => theme.colors.divider};
  &[data-kind='error'] {
    background: ${({ theme }) => theme.colors.dangerSoft};
    color: ${({ theme }) => theme.colors.danger};
  }
  &[data-kind='success'] {
    background: ${({ theme }) => theme.colors.successSoft};
    color: ${({ theme }) => theme.colors.success};
  }
  > svg {
    width: ${({ theme }) => theme.size(16)};
    flex-shrink: 0;
  }
`
export const InfoText = styled.div`
  flex: 1;
  max-height: 18vh;
  overflow: auto;
  overflow-wrap: anywhere;
  summary {
    cursor: pointer;
  }
`
export const Detail = styled.span`
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: ${({ theme }) => theme.font.size.sm};
  color: ${({ theme }) => theme.colors.secondary};
`
export const Progress = styled.progress`
  width: 20vw;
  accent-color: ${({ theme }) => theme.colors.accent};
`
