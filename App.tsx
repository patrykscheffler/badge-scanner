import React from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import tw, { useAppColorScheme, useDeviceContext } from "twrnc";

import useCachedResources from "./hooks/useCachedResources";
import useColorScheme from "./hooks/useColorScheme";
import Navigation from "./navigation";
import useStore from "./stores/useStore";
import { initListeners, initSocket } from "./socket/socket";
import { prepareDatabase } from "./database/db";

export default function App() {
  const setDeviceName = useStore((state) => state.setDeviceName);

  const isLoadingComplete = useCachedResources();
  const colorScheme = useColorScheme();
  useDeviceContext(tw, {
    observeDeviceColorSchemeChanges: false,
    initialColorScheme: "dark",
  });
  const [_appColorScheme, _toggleColorScheme, setColorScheme] =
    useAppColorScheme(tw);

  React.useEffect(() => {
    (async () => {
      const deviceName = await AsyncStorage.getItem("device_name");
      setDeviceName(deviceName);

      const socket = initSocket();
      initListeners(socket, deviceName);
    })();

    prepareDatabase();
    setColorScheme(colorScheme);
  }, []);

  if (!isLoadingComplete) {
    return null;
  } else {
    return (
      <SafeAreaProvider>
        <Navigation colorScheme={colorScheme} />
        <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
      </SafeAreaProvider>
    );
  }
}
