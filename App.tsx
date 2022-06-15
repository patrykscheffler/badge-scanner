import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from "@react-native-async-storage/async-storage";

import useCachedResources from './hooks/useCachedResources';
import useColorScheme from './hooks/useColorScheme';
import Navigation from './navigation';
import useStore from './stores/useStore';
import { initListeners, initSocket } from './socket/socket';
import tw, { useDeviceContext } from 'twrnc';

export default function App() {
  const [deviceName, setDeviceName] = useStore(state => [state.device?.name, state.setDeviceName]);
  const isLoadingComplete = useCachedResources();
  const colorScheme = useColorScheme();
  useDeviceContext(tw);

  React.useEffect(() => {
    (async () => {
      const deviceName = await AsyncStorage.getItem("device_name");
      setDeviceName(deviceName);

      const socket = initSocket();
      initListeners(socket, deviceName);
    })();
    
  }, []);

  if (!isLoadingComplete) {
    return null;
  } else {
    return (
      <SafeAreaProvider>
        <Navigation colorScheme={colorScheme} />
        <StatusBar />
      </SafeAreaProvider>
    );
  }
}
