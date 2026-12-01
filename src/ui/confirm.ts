import { Alert, Platform } from 'react-native';

/** A yes/no question that works in the browser and on phones. */
export function confirmAsk(title: string, message: string, yes = 'Yes, go back'): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(typeof window === 'undefined' ? true : window.confirm(`${title}\n\n${message}`));
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [{ text: 'Stay here', style: 'cancel', onPress: () => resolve(false) }, { text: yes, onPress: () => resolve(true) }],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}