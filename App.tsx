import React from 'react';
import socketIO from 'socket.io-client';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import useCachedResources from './hooks/useCachedResources';
import useColorScheme from './hooks/useColorScheme';
import Navigation from './navigation';
import useStore from './stores/useStore';

export default function App() {
  const isLoadingComplete = useCachedResources();
  const colorScheme = useColorScheme();
  const setConnected = useStore(state => state.setConnected);

  React.useEffect(() => {
    const socket = socketIO('https://panel.identi.pl', {
      transports: ['websocket'],
    }); 
    socket.connect(); 
    socket.on('connect', () => {
      setConnected(true);
      console.log('connected to socket server'); 
    });
    socket.on('error', (error) => { 
      console.log(error); 
    });

    socket.on("connect_error", (err) => {
      console.error(`connect_error due to ${err.message}`, err);
    });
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
