import React from 'react';
import { View } from 'react-native';
import useAppTheme from '../theme/ThemeProvider';

export default function AppCard({ children, style }) {
  const colors = useAppTheme();

  return (
    <View
      style={[
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: 12,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
