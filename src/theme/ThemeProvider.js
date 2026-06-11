import useThemeStore from '../store/themeStore';
import { lightTheme, darkTheme } from './colors';

const useAppTheme = () => {
  const theme = useThemeStore(state => state?.theme);

  // Fallback to lightTheme if theme is undefined
  if (!theme || (theme !== 'light' && theme !== 'dark')) {
    return lightTheme;
  }

  return theme === 'light' ? lightTheme : darkTheme;
};

export default useAppTheme;
