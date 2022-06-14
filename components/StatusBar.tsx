import * as React from "react";
import * as Battery from "expo-battery";
import { View, Text } from "react-native";
import tw from "twrnc";

import useStore from "../stores/useStore";
import { Feather } from "@expo/vector-icons";

const StatusBar: React.FC = () => {
  const isSocketConnection = useStore((state) => state.connected);
  const [batteryLevel, setBatteryLevel] = React.useState<number | null>(null);
  const [isInternetReachable, setIsInternetReacable] = React.useState(false);

  // Battery listener
  React.useEffect(() => {
    (async () => {
      const batteryLevel = await Battery.getBatteryLevelAsync();
      setBatteryLevel(batteryLevel);
    })();

    const subscription = Battery.addBatteryLevelListener(({ batteryLevel }) =>
      setBatteryLevel(batteryLevel)
    );
    return () => subscription.remove();
  }, []);

  return (
    <View
      style={[
        tw`absolute top-0 w-full h-8 px-4 flex flex-row justify-between items-center`,
        tw.style({
          "bg-green-500": isSocketConnection && isInternetReachable,
          "bg-red-500": !isSocketConnection || !isInternetReachable,
        }),
      ]}
    >
      <View style={tw`flex flex-row`}>
        <Feather
          style={tw`text-white font-bold`}
          size="20"
          name={isSocketConnection ? "cloud" : "cloud-off"}
        />
        <Feather
          style={tw`text-white font-bold ml-2`}
          size="20"
          name={isInternetReachable ? "wifi" : "wifi-off"}
        />
      </View>
      <Text style={tw`text-white font-bold`}>
        {!isSocketConnection
          ? "No server connection"
          : !isInternetReachable
          ? "No internet connection"
          : ""}
      </Text>
      <Text style={tw`text-white font-bold`}>D01</Text>
    </View>
  );
};

export default StatusBar;
