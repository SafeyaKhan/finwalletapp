import React from 'react';
import { Text } from 'react-native';
import useAppTheme from '../theme/ThemeProvider';

export default function AppText({ children, style, ...props }) {
  const colors = useAppTheme();

  return (
    <Text
      style={[
        {
          color: colors.text,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
}
