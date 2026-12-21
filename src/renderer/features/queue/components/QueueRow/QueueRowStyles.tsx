import styled from '@emotion/styled'

export const Row = styled.li`
  display: flex;
  align-items: center;
  min-width: ${({ theme }) => theme.size(0)};
  padding: ${({ theme }) => theme.space(10)} ${({ theme }) => theme.space(12)}
    ${({ theme }) => theme.space(10)} ${({ theme }) => theme.space(6)};
  border-radius: ${({ theme }) => theme.radius.md};
  outline-offset: ${({ theme }) => theme.space(-2)};
  cursor: grab;
  &[data-insert='before'] {
    box-shadow: 0 -2px 0 ${({ theme }) => theme.colors.accent};
  }
  &[data-insert='after'] {
    box-shadow: 0 2px 0 ${({ theme }) => theme.colors.accent};
  }
  transition: background-color ${({ theme }) => theme.motion.fast}
    ${({ theme }) => theme.motion.ease};

  &:hover {
    background: ${({ theme }) => theme.colors.hover};
  }

  &[aria-selected='true'] {
    background: ${({ theme }) => theme.colors.selected};
  }

  [aria-disabled='true'] > & {
    cursor: default;
  }
`

export const Toggle = styled.span`
  position: relative;
  > svg {
    display: none;
    position: absolute;
    top: 0;
    height: ${({ theme }) => theme.size(16)};
    color: ${({ theme }) => theme.colors.secondary};
  }
  [aria-disabled='false'] > li:hover & {
    > span:first-child {
      visibility: hidden;
    }
    > svg {
      display: block;
    }
  }
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space(5)};
  width: ${({ theme }) => theme.size(32)};
  flex-shrink: 0;
  align-self: stretch;
  font-variant-numeric: tabular-nums;
  font-size: ${({ theme }) => theme.font.size.xs};
  color: ${({ theme }) => theme.colors.muted};
`

export const Checkbox = styled.span`
  display: grid;
  place-items: center;
  width: ${({ theme }) => theme.size(16)};
  height: ${({ theme }) => theme.size(16)};
  background: ${({ theme }) => theme.colors.surface};
  border: ${({ theme }) => theme.border.thin} solid ${({ theme }) => theme.colors.disabled};
  border-radius: ${({ theme }) => theme.size(5)};
  color: ${({ theme }) => theme.colors.onAccent};
  transition-property: background-color, border-color;
  transition-duration: ${({ theme }) => theme.motion.fast};
  transition-timing-function: ${({ theme }) => theme.motion.ease};

  [data-toggle]:hover & {
    border-color: ${({ theme }) => theme.colors.accent};
  }

  [aria-selected='true'] & {
    background: ${({ theme }) => theme.colors.accent};
    border-color: ${({ theme }) => theme.colors.accent};
  }

  > svg {
    width: ${({ theme }) => theme.size(12)};
    height: ${({ theme }) => theme.size(12)};
    stroke-width: ${({ theme }) => theme.size(3)};
  }
`

export const Cover = styled.span`
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: ${({ theme }) => theme.size(48)};
  height: ${({ theme }) => theme.size(48)};
  margin-inline: ${({ theme }) => theme.space(3)} ${({ theme }) => theme.space(11)};
  color: ${({ theme }) => theme.colors.secondary};
  background: ${({ theme }) => theme.colors.divider};
  border-radius: ${({ theme }) => theme.radius.sm};
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  > svg {
    width: ${({ theme }) => theme.size(19)};
    height: ${({ theme }) => theme.size(19)};
  }
`

export const Details = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space(2)};
  flex: 1;
  min-width: ${({ theme }) => theme.size(0)};
  line-height: ${({ theme }) => theme.font.line.normal};
`

export const Title = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: ${({ theme }) => theme.font.weight.semibold};
`

export const Artist = styled(Title)`
  font-size: ${({ theme }) => theme.font.size.sm};
  font-weight: ${({ theme }) => theme.font.weight.regular};
  color: ${({ theme }) => theme.colors.secondary};
`

export const Info = styled(Artist)`
  font-size: ${({ theme }) => theme.font.size.xs};
  color: ${({ theme }) => theme.colors.muted};
  font-variant-numeric: tabular-nums;
`

export const Status = styled.span<{ $tone: 'danger' | 'warning' | 'success' }>`
  display: flex;
  flex-shrink: 0;
  margin-left: ${({ theme }) => theme.space(8)};
  color: ${({ theme, $tone }) => theme.colors[$tone]};

  > svg {
    width: ${({ theme }) => theme.size(16)};
    height: ${({ theme }) => theme.size(16)};
  }
`
