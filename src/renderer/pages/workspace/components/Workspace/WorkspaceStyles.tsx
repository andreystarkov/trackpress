import styled from '@emotion/styled'
import { rgba } from 'polished'

export const Frame = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.surface};
`
export const Columns = styled.div`
  display: grid;
  grid-template-columns:
    clamp(${({ theme }) => theme.size(300)}, 32vw, ${({ theme }) => theme.size(420)})
    minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  min-height: 0;
  flex: 1;
`
export const DropZone = styled.div`
  position: fixed;
  inset: ${({ theme }) => theme.space(68)} ${({ theme }) => theme.space(10)}
    ${({ theme }) => theme.space(10)};
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space(12)};
  border: ${({ theme }) => theme.border.thick} dashed ${({ theme }) => theme.colors.accent};
  background: ${({ theme }) => rgba(theme.colors.surface, 0.93)};
  pointer-events: none;
  border-radius: ${({ theme }) => theme.radius.xl};
  font-size: ${({ theme }) => theme.font.size.xl};
  font-weight: ${({ theme }) => theme.font.weight.semibold};
  color: ${({ theme }) => theme.colors.accent};
`
