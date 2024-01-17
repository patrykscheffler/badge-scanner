import tw from "twrnc";
import React from "react";
import { Audio } from "expo-av";
import { BarCodeScanner } from "expo-barcode-scanner";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";

import { RootTabScreenProps } from "../types";
import QRCodeSvg from "../components/QRCodeSvg";
import useStore from "../stores/useStore";
import StatusBar from "../components/StatusBar";
import { getBadge } from "../database/db";

export default function ScannerScreen({
  navigation,
}: RootTabScreenProps<"Scanner">) {
  const [hasPermission, setHasPermission] = React.useState<boolean | null>(
    null
  );
  const [lastScan, setLastScan] = React.useState<string | null>(null);
  const [sound, setSound] = React.useState<Audio.Sound>();

  const isScanning = useStore((state) => state.isScanning);
  const connected = useStore((state) => state.connected);
  const device = useStore((state) => state.device);

  const showCamera = isScanning && hasPermission;

  React.useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      setLastScan(null);
      setHasPermission(false);
      (async () => {
        const { status } = await BarCodeScanner.requestPermissionsAsync();
        setHasPermission(status === "granted");
      })();
    });

    // Return the function to unsubscribe from the event so it gets removed on unmount
    return unsubscribe;
  }, [navigation]);

  React.useEffect(() => {
    if (!lastScan) return;

    (async () => {
      const badge = await getBadge(lastScan);
      playSound();

      let status = "forbidden";
      if (badge?.accreditation === 1) status = "positive";
      else if (badge?.accreditation === 4) status = "warning";

      navigation.navigate("Modal", { status });
    })();

    // Handle qr code scan

    // Clear value to allow scanning the same badge again
    const timer = setTimeout(() => {
      setLastScan(null);
    }, 2000);

    return () => clearTimeout(timer);
  }, [lastScan]);

  const handleBarCodeScanned = ({ data }) => {
    const scan = data?.match(/\/g\/([^/]+)$/)?.[1];
    setLastScan(scan);
  };

  React.useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  const playSound = async () => {
    const { sound } = await Audio.Sound.createAsync(
      require("../assets/sounds/beep-sound.mp3")
    );
    setSound(sound);

    await sound.playAsync();
  };

  return (
    <View style={tw`flex-1 items-center justify-center`}>
      {showCamera && (
        <>
          <BarCodeScanner
            onBarCodeScanned={handleBarCodeScanned}
            barCodeTypes={[BarCodeScanner.Constants.BarCodeType.qr]}
            style={StyleSheet.absoluteFillObject}
          />

          <QRCodeSvg style={{ width: 200, height: 220 }} />

          {/* Test buttons */}
          {/* <View style={tw`flex flex-row mt-2`}>
            <TouchableOpacity
              style={tw`bg-green-500 hover:bg-blue-700 py-2 px-4 rounded`}
              onPress={() =>
                navigation.navigate("Modal", { status: "positive" })
              }
            >
              <Text style={tw`text-white font-bold`}>positive</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={tw`bg-yellow-500 ml-2 hover:bg-blue-700 py-2 px-4 rounded`}
              onPress={() =>
                navigation.navigate("Modal", { status: "warning" })
              }
            >
              <Text style={tw`text-white font-bold`}>warning</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={tw`bg-red-500 ml-2 hover:bg-blue-700 py-2 px-4 rounded`}
              onPress={() =>
                navigation.navigate("Modal", { status: "forbidden" })
              }
            >
              <Text style={tw`text-white font-bold`}>forbidden</Text>
            </TouchableOpacity>
          </View> */}
        </>
      )}

      {!showCamera && (
        <>
          <Text style={tw`text-2xl font-bold text-black dark:text-white`}>
            {device?.name || "Device hasn't been setup yet"}
          </Text>
          {!connected && (
            <Text style={tw`text-xl mt-5 text-red-500 font-bold`}>
              No server connection
            </Text>
          )}

          <Text style={tw`text-xl mt-5 text-red-500 font-bold`}>
            No local database
          </Text>
        </>
      )}

      <StatusBar />
    </View>
  );
}
