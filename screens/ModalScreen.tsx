import { StatusBar } from "expo-status-bar";
import { Platform, View, Text } from "react-native";
import tw from "twrnc";

export default function ModalScreen(props) {
  const status = props.route?.params?.status;

  return (
    <View
      style={[
        tw`flex-1 justify-center items-center`,
        tw.style({
          "bg-green-500": status === "success",
          "bg-yellow-500": status === "warning",
          "bg-red-500": status === "error",
        }),
      ]}
    >
      <Text style={tw`text-lg font-bold`}>Success</Text>

      {/* Use a light status bar on iOS to account for the black space above the modal */}
      <StatusBar style={Platform.OS === "ios" ? "light" : "auto"} />
    </View>
  );
}
