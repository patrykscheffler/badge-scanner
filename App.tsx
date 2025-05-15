import React, { useEffect } from "react";
import * as Battery from "expo-battery";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import tw, { useAppColorScheme, useDeviceContext } from "twrnc";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { View, Text } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import * as Sentry from "@sentry/react-native";
import * as Location from "expo-location";

import useCachedResources from "./hooks/useCachedResources";
import useColorScheme from "./hooks/useColorScheme";
import migrations from "./drizzle/migrations";
import Navigation from "./navigation";
import useStore from "./stores/useStore";
import { initListeners, initSocket } from "./socket/socket";
import { db, getAllScripts } from "./database";
import useInterval from "./hooks/useInterval";
import { syncUnsyncedLogs } from "./database/db";

Sentry.init({
  dsn: "https://37aa3813bd7dfcade9d71f827ec77a01@sentry.uniqsoft.pl/45",

  // Adds more context data to events (IP address, cookies, user, etc.)
  // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
  sendDefaultPii: true,

  tracesSampleRate: 0.2,
});

export default Sentry.wrap(function App() {
  const { success, error } = useMigrations(db, migrations);

  const setDeviceName = useStore((state) => state.setDeviceName);
  const device = useStore((state) => state.device);
  const socket = useStore((state) => state.socket);
  const connected = useStore((state) => state.connected);

  const isLoadingComplete = useCachedResources();
  const colorScheme = useColorScheme();
  useDeviceContext(tw, {
    observeDeviceColorSchemeChanges: false,
    initialColorScheme: "dark",
  });
  const [_appColorScheme, _toggleColorScheme, setColorScheme] =
    useAppColorScheme(tw);

  useInterval(async () => {
    if (!socket || !device) return;

    const batteryLevel = await Battery.getBatteryLevelAsync();
    const networkState = await NetInfo.fetch();

    const wifis = networkState.type === "wifi" ? [networkState.details] : null;
    const ips =
      networkState.type === "wifi" ? [networkState.details?.ipAddress] : null;

    socket.emit("data", {
      hostname: device.name,
      last_battery: batteryLevel * 100,
      wifis,
      ips,
    });
  }, 10_000);

  useEffect(() => {
    (async () => {
      const deviceName = await AsyncStorage.getItem("device_name");
      setDeviceName(deviceName);

      const socket = initSocket();
      initListeners(socket, deviceName);
    })();

    setColorScheme(colorScheme);
  }, []);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      if (state.isConnected && connected) {
        syncUnsyncedLogs();
      }
    });

    return () => {
      unsubscribe();
    };
  }, [connected]);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      await Location.requestForegroundPermissionsAsync();
    } catch (err) {
      console.error(`Error requesting permissions`, err);
    }
  };

  if (error) {
    return (
      <View>
        <Text>Migration error: {error.message}</Text>
      </View>
    );
  }

  if (!success) {
    return (
      <View>
        <Text>Migration is in progress...</Text>
      </View>
    );
  }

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
});
