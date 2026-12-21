import styled from '@emotion/styled'

export const Layout = styled.div`
  display: grid;
  grid-template-columns:
    clamp(${({ theme }) => theme.size(188)}, 19vw, ${({ theme }) => theme.size(228)})
    minmax(0, 1fr);
  gap: clamp(${({ theme }) => theme.space(20)}, 2.3vw, ${({ theme }) => theme.space(32)});
`
export const Artwork = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space(10)};
`
export const Cover = styled.button`
  width: 100%;
  aspect-ratio: 1;
  border: ${({ theme }) => theme.border.thin} dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.subtle};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space(10)};
  padding: ${({ theme }) => theme.space(16)};
  color: ${({ theme }) => theme.colors.secondary};
  line-height: ${({ theme }) => theme.font.line.normal};
  font-size: ${({ theme }) => theme.font.size.sm};
  text-wrap: balance;
  overflow: hidden;
  transition:
    background ${({ theme }) => theme.motion.normal} ${({ theme }) => theme.motion.ease},
    box-shadow ${({ theme }) => theme.motion.normal} ${({ theme }) => theme.motion.ease};
  & > svg {
    width: ${({ theme }) => theme.size(28)};
    height: ${({ theme }) => theme.size(28)};
    stroke-width: 1.55;
  }
  &:has(img) {
    padding: 0;
    border: none;
    position: relative;
    box-shadow: ${({ theme }) => theme.shadow.sm};
  }
  img {
    width: 100%;
    height: 100%;
    position: absolute;
    object-fit: cover;
  }
  &:enabled:hover {
    box-shadow: ${({ theme }) => theme.shadow.focus};
    background: ${({ theme }) => theme.colors.accentSoft};
    color: ${({ theme }) => theme.colors.accent};
  }
`
export const Buttons = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space(8)};
  button:first-of-type {
    flex: 1;
  }
  button:nth-of-type(2):hover {
    color: ${({ theme }) => theme.colors.danger};
  }
`
export const Fields = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space(14)};
`
export const Label = styled.label`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space(7)};
  font-weight: ${({ theme }) => theme.font.weight.semibold};
  &:last-of-type {
    flex: 1;
  }
`
export const Comment = styled.textarea`
  display: block;
  flex: 1;
  min-height: ${({ theme }) => theme.size(58)};
  padding: ${({ theme }) => theme.space(10)} ${({ theme }) => theme.control.md.inset};
  font-size: ${({ theme }) => theme.font.size.md};
  font-weight: ${({ theme }) => theme.font.weight.regular};
  color: ${({ theme }) => theme.colors.text};
  border: ${({ theme }) => theme.border.thin} solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.md};
  resize: none;
  background: ${({ theme }) => theme.colors.surface};
  caret-color: ${({ theme }) => theme.colors.accent};
  transition:
    border-color ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.ease},
    box-shadow ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.ease};
  &::placeholder {
    color: ${({ theme }) => theme.colors.muted};
  }
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accent};
    box-shadow: ${({ theme }) => theme.shadow.focus};
  }
  &:disabled {
    background: ${({ theme }) => theme.colors.subtle};
    color: ${({ theme }) => theme.colors.muted};
  }
`
