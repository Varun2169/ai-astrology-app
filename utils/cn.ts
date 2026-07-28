import type { StyleProp, ViewStyle } from 'react-native';

export const combineStyles = (...styles: (StyleProp<ViewStyle> | undefined)[]) => styles;
