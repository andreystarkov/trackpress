import { Workspace } from '@/pages/workspace'
import { GlobalStyles, ThemeProvider } from '@/shared/theme'

import { useAppearance } from './hooks/useAppearance'

export function App() {
  const { theme, appearance, change } = useAppearance()

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles />
      <Workspace
        appearance={appearance}
        onAppearanceChange={change}
      />
    </ThemeProvider>
  )
}
