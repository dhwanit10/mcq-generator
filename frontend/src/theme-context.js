import { createContext, useContext } from 'react';

export const ThemeContext = createContext({
  theme: 'light',
  toggleTheme: () => {},
  isSystem: true,
});

export function useTheme() {
  return useContext(ThemeContext);
}
