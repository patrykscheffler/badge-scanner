import * as React from "react";
import { View, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import NetInfo from "@react-native-community/netinfo";
import tw from "twrnc";

import useStore from "../stores/useStore";

const StatusBar: React.FC = () => {
  const event = useStore((state) => state.event);
  const device = useStore((state) => state.device);
  const isSocketConnection = useStore((state) => state.connected);
  const [isInternetReachable, setIsInternetReacable] = React.useState(false);

  // Network listener
  React.useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsInternetReacable(state.isInternetReachable || false);
    });

    return () => unsubscribe();
  }, []);

  const getStatusMessage = () => {
    if (!isSocketConnection) return "No server connection";
    if (!isInternetReachable) return "No internet connection";

    return device?.description || "";
  };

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
          numberOfLines={1}
        >
          {getStatusMessage()}
        </Text>

        <Text style={tw`text-white font-bold`}>{device?.name}</Text>
      </View>
    </View>
  );
};

export default StatusBar;
