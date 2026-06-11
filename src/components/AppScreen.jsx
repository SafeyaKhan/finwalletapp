import React from 'react';
import { View } from 'react-native';
import useAppTheme from '../theme/ThemeProvider';

export default function AppScreen({ children, style }) {
  const colors = useAppTheme();

  return (
    <View
      style={[
        {
          flex: 1,
          backgroundColor: colors.background,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
