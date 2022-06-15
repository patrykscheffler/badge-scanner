import * as React from "react";
import * as Battery from "expo-battery";
import { View, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import NetInfo from '@react-native-community/netinfo';
import tw from "twrnc";

import useStore from "../stores/useStore";

const StatusBar: React.FC = () => {
  const isSocketConnection = useStore((state) => state.connected);
  const deviceName = useStore((state) => state.device?.name);
  const [batteryLevel, setBatteryLevel] = React.useState<number | null>(null);
  const [isInternetReachable, setIsInternetReacable] = React.useState(false);

  // Battery listener
  React.useEffect(() => {
    const subscription = Battery.addBatteryLevelListener(({ batteryLevel }) =>
      setBatteryLevel(batteryLevel)
    );
    return () => subscription.remove();
  }, []);

  // Network listener
  React.useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsInternetReacable(state.isInternetReachable || false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <View
      style={[
        tw`absolute bottom-0 w-full h-8 px-4 flex flex-row justify-between items-center`,
        tw.style({
          "bg-green-500": isSocketConnection && isInternetReachable,
          "bg-red-500": !isSocketConnection || !isInternetReachable,
        }),
      ]}
    >
      <View style={tw`flex flex-row`}>
        <Feather
          style={tw`text-white font-bold`}
          size={20}
          name={isSocketConnection ? "cloud" : "cloud-off"}
        />
        <Feather
          style={tw`text-white font-bold ml-2`}
          size={20}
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
      <Text style={tw`text-white font-bold`}>{deviceName}</Text>
    </View>
  );
};

export default StatusBar;
