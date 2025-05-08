import * as React from "react";
import * as Battery from "expo-battery";
import { View, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import NetInfo from "@react-native-community/netinfo";
import tw from "twrnc";

import useStore from "../stores/useStore";

const StatusBar: React.FC = () => {
  const event = useStore((state) => state.event);
  const device = useStore((state) => state.device);
  const socket = useStore((state) => state.socket);
  const isSocketConnection = useStore((state) => state.connected);
  const [batteryLevel, setBatteryLevel] = React.useState<number | null>(null);
  const [isInternetReachable, setIsInternetReacable] = React.useState(false);

  // Battery listener
  React.useEffect(() => {
    if (!socket) return;

    (async () => {
      const batteryLevel = await Battery.getBatteryLevelAsync();
      socket?.emit(
        "battery_level",
        device?.name,
        batteryLevel * 100,
        "scanner"
      );
      setBatteryLevel(batteryLevel);
    })();

    const subscription = Battery.addBatteryLevelListener(({ batteryLevel }) => {
      socket?.emit(
        "battery_level",
        device?.name,
        batteryLevel * 100,
        "scanner"
      );
      setBatteryLevel(batteryLevel);
    });
    return () => subscription.remove();
  }, [socket]);

  // Network listener
  React.useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsInternetReacable(state.isInternetReachable || false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <View style={tw`absolute bottom-0 w-full`}>
      {event && (
        <View
          style={tw`bg-[${
            event.color || "#2733D5"
          }] h-8 px-4 flex flex-row justify-center items-center`}
        >
          <Text style={tw`text-[${event.font_color || "#ffffff"}] font-bold`}>
            {event.name}
          </Text>
        </View>
      )}

      <View
        style={[
          tw`h-8 px-4 flex flex-row justify-between items-center`,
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
        <Text
          style={tw`w-3/5 text-center text-white font-bold`}
          ellipsizeMode="tail"
        >
          {!isSocketConnection
            ? "No server connection"
            : !isInternetReachable
            ? "No internet connection"
            : ""}
          {isSocketConnection && device?.description}
        </Text>
        <Text style={tw`text-white font-bold`}>{device?.name}</Text>
      </View>
    </View>
  );
};

export default StatusBar;
