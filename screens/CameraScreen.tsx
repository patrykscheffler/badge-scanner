import tw from "twrnc";
import React from "react";
import { Audio } from "expo-av";
import { TouchableOpacity, View, Text, TextInput } from "react-native";
import { useFocusEffect, useIsFocused } from "@react-navigation/native";
import {
  BarcodeScanningResult,
  CameraView,
  useCameraPermissions,
} from "expo-camera";

import { RootTabScreenProps, Status } from "../types";
import QRCodeSvg from "../components/QRCodeSvg";
import useStore from "../stores/useStore";
import StatusBar from "../components/StatusBar";
import { getBadge } from "../database/db";

export default function CameraScreen({
  navigation,
}: RootTabScreenProps<"Camera">) {
  const isFocused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();
  const [lastScan, setLastScan] = React.useState<string | null>(null);
  const [sound, setSound] = React.useState<Audio.Sound>();

  const connected = useStore((state) => state.connected);
  const isReady = useStore((state) => state.isReady);
  const device = useStore((state) => state.device);

  const scanning = isFocused && isReady;

  React.useEffect(() => {
    if (!lastScan) return;

    (async () => {
      const badge = await getBadge(lastScan);
      playSound();

      let status: Status = "forbidden";
      if (badge?.accreditation === 1) status = "positive";
      else if (badge?.accreditation === 4) status = "warning";

      navigation.navigate("Modal", { status });
    })();

    // Clear value to allow scanning the same badge again
    const timer = setTimeout(() => {
      setLastScan(null);
    }, 2000);

    return () => clearTimeout(timer);
  }, [lastScan]);

  React.useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  if (!permission) {
    // Camera permissions are still loading.
    return <View />;
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet.
    return (
      <View style={tw`flex-1 gap-8 px-8 justify-center`}>
        <Text style={tw`text-md text-center text-black dark:text-white`}>
          We need your permission to show the camera
        </Text>
        <TouchableOpacity
          style={tw`bg-slate-700 p-4 rounded`}
          onPress={requestPermission}
        >
          <Text style={tw`text-white text-center font-bold`}>
            grant permission
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const playSound = async () => {
    const { sound } = await Audio.Sound.createAsync(
      require("../assets/sounds/beep-sound.mp3")
    );
    setSound(sound);

    await sound.playAsync();
  };

  const handleBarCodeScanned = ({ data }: BarcodeScanningResult) => {
    console.log("scan", data);
    const scan = data.match(/\/g\/([^/]+)$/)?.[1];
    if (scan) setLastScan(scan);
  };

  return (
    <View style={tw`flex-1 justify-center`}>
      {scanning ? (
        <CameraView
          style={tw`flex-1 items-center justify-center`}
          onBarcodeScanned={handleBarCodeScanned}
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        >
          <QRCodeSvg style={{ width: 200, height: 220 }} />
        </CameraView>
      ) : (
        <View style={tw`flex-1 items-center justify-center gap-8`}>
          <Text
            style={tw`text-2xl font-bold text-center text-black dark:text-white`}
          >
            {device?.name || "Device hasn't been setup yet"}
          </Text>
          {!connected && (
            <Text style={tw`text-xl mt-5 text-red-500 font-bold text-center`}>
              No server connection
            </Text>
          )}
        </View>
      )}

      <StatusBar />
    </View>
  );
}
