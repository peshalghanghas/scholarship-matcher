// Phones: ask the operating system whether the device has a connection.
import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

export function useOnline(): boolean {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const stop = NetInfo.addEventListener((st) => setOnline(st.isConnected !== false && st.isInternetReachable !== false));
    return () => stop();
  }, []);
  return online;
}