import { Button, TouchableOpacity, View, Text } from "react-native";
import tw, { useAppColorScheme } from "twrnc";

import { RootTabScreenProps } from "../types";
import QRCodeSvg from "../components/QRCodeSvg";
import useStore from "../stores/useStore";
import StatusBar from "../components/StatusBar";

export default function ScannerScreen({
  navigation,
}: RootTabScreenProps<"Scanner">) {
  const socket = useStore((state) => state.socket);
  const { isScanning, setIsScanning } = useStore((state) => ({
    isScanning: state.isScanning,
    setIsScanning: state.setIsScanning,
  }));

  return (
    <View style={tw`flex-1 items-center justify-center`}>
      <QRCodeSvg style={{ width: 200, height: 220 }} />
      <TouchableOpacity
        style={tw`bg-blue-500 hover:bg-blue-700 py-2 px-4 rounded`}
        onPress={() => setIsScanning(!isScanning)}
      >
        <Text style={tw`text-white font-bold`}>Turn {isScanning ? "OFF" : "ON"}</Text>
      </TouchableOpacity>
      <View style={tw`flex flex-row mt-2`}>
        <TouchableOpacity
          style={tw`bg-green-500 hover:bg-blue-700 py-2 px-4 rounded`}
          onPress={() => navigation.navigate("Modal", { status: "positive" })}
        >
          <Text style={tw`text-white font-bold`}>positive</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={tw`bg-yellow-500 ml-2 hover:bg-blue-700 py-2 px-4 rounded`}
          onPress={() => navigation.navigate("Modal", { status: "warning" })}
        >
          <Text style={tw`text-white font-bold`}>warning</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={tw`bg-red-500 ml-2 hover:bg-blue-700 py-2 px-4 rounded`}
          onPress={() => navigation.navigate("Modal", { status: "forbidden" })}
        >
          <Text style={tw`text-white font-bold`}>forbidden</Text>
        </TouchableOpacity>
      </View>
      <StatusBar />
    </View>
  );
}
