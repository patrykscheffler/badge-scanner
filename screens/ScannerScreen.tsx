import { Button, TouchableOpacity, View, Text } from "react-native";
import tw from "twrnc";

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
      <Button
        title="test"
        onPress={() => {
          if (!socket) return;
          socket.emit("test");
        }}
      />
      <TouchableOpacity
        style={tw`bg-green-500 my-2 hover:bg-blue-700 py-2 px-4 rounded`}
        onPress={() => navigation.navigate("Modal", { status: "success" })}
      >
        <Text style={tw`text-white font-bold`}>Scan success</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={tw`bg-yellow-500 my-2 hover:bg-blue-700 py-2 px-4 rounded`}
        onPress={() => navigation.navigate("Modal", { status: "warning" })}
      >
        <Text style={tw`text-white font-bold`}>Scan warning</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={tw`bg-red-500 my-2 hover:bg-blue-700 py-2 px-4 rounded`}
        onPress={() => navigation.navigate("Modal", { status: "error" })}
      >
        <Text style={tw`text-white font-bold`}>Scan error</Text>
      </TouchableOpacity>
      <StatusBar />
    </View>
  );
}
