import tw from "twrnc";
import React from "react";
import { View, Text, TextInput, Button } from "react-native";
import { useFocusEffect, useIsFocused } from "@react-navigation/native";

import { RootTabScreenProps } from "../types";
import QRCodeSvg from "../components/QRCodeSvg";
import useStore from "../stores/useStore";
import StatusBar from "../components/StatusBar";
import { getRecentLogs, scanBadge } from "../database/db";

export default function ScannerScreen({
  navigation,
}: RootTabScreenProps<"Scanner">) {
  const isFocused = useIsFocused();
  const [lastScan, setLastScan] = React.useState<string | null>(null);

  const inputRef = React.useRef<TextInput>(null);

  const connected = useStore((state) => state.connected);
  const isReady = useStore((state) => state.isReady);
  const device = useStore((state) => state.device);

  const scanning = isFocused && isReady;

  React.useEffect(() => {
    if (!lastScan) return;

    (() => {
      const status = scanBadge(lastScan);

      const logs = getRecentLogs();

      if (socket) {
        socket
          .timeout(5000)
          .emit(
            "sync-logs",
            device?.name,
            logs,
            (error: any, response: { status: "ok" | "error" }) => {
              if (error) {
                // TODO try again
              } else {
                if (response.status === "ok") {
                  // TODO update logs
                } else {
                  // TODO try again
                }
              }
            }
          );
      }

      if (status) navigation.navigate("Modal", { status });
    })();

    // Clear value to allow scanning the same badge again
    const timer = setTimeout(() => {
      setLastScan(null);
    }, 2000);

    return () => clearTimeout(timer);
  }, [lastScan]);

  useFocusEffect(
    React.useCallback(() => {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }, [])
  );

  const handleTextInput = (text: string) => {
    const scan = text.match(/\/g\/([^/]+)$/)?.[1];
    if (scan) setLastScan(scan);

    inputRef.current?.clear();
    inputRef.current?.focus();
  };

  return (
    <View style={tw`flex-1 justify-center`}>
      <View style={tw`flex-1 items-center justify-center gap-8`}>
        <TextInput
          ref={inputRef}
          value=""
          autoFocus
          showSoftInputOnFocus={false}
          onChangeText={handleTextInput}
          style={tw`absolute opacity-0`}
        />
        {scanning ? (
          <QRCodeSvg style={{ width: 200, height: 220 }} />
        ) : (
          <Text
            style={tw`text-2xl font-bold text-center text-black dark:text-white`}
          >
            {device?.name || "Device hasn't been setup yet"}
          </Text>
        )}
        {!connected && (
          <Text style={tw`text-xl mt-5 text-red-500 font-bold text-center`}>
            No server connection
          </Text>
        )}
      </View>

      <StatusBar />
    </View>
  );
}
