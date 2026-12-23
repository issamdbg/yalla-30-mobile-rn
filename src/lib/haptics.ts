import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export type TapStyle =
  | 'light'
  | 'medium'
  | 'heavy'
  | 'selection'
  | 'success'
  | 'warning';

/** Fire-and-forget haptic feedback; every failure (web, simulator) is ignored. */
export function tap(style: TapStyle = 'light'): void {
  if (Platform.OS === 'web') return;
  try {
    if (style === 'selection') {
      void Haptics.selectionAsync();
    } else if (style === 'success') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (style === 'warning') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } else if (style === 'light') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else if (style === 'medium') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
  } catch {
    // haptics unavailable
  }
}
