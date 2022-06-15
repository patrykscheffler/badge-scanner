import { TouchableOpacity, View, Text } from "react-native";
import tw from "twrnc";

import { RootTabScreenProps } from "../types";
import QRCodeSvg from "../components/QRCodeSvg";
import useStore from "../stores/useStore";
import StatusBar from "../components/StatusBar";

export default function ScannerScreen({
  navigation,
}: RootTabScreenProps<"Scanner">) {
  const device = useStore((state) => state.device);
  const isScanning = useStore((state) => state.isScanning);
  const connected = useStore((state) => state.connected);

  return (
    <View style={tw`flex-1 items-center justify-center`}>
      {isScanning && (
        <>
          <QRCodeSvg style={{ width: 200, height: 220 }} />

          {/* Test buttons, beofore scanning is available */}
          <View style={tw`flex flex-row mt-2`}>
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
          </View>
        </>
      )}

      {!isScanning && (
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
