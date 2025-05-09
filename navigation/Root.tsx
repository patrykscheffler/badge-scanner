import { Feather } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import * as React from "react";
// import { Pressable } from "react-native";

import Colors from "../constants/Colors";
import useColorScheme from "../hooks/useColorScheme";
import ScannerScreen from "../screens/ScannerScreen";
// import ChatScreen from "../screens/ChatScreen";
import { RootTabParamList, RootTabScreenProps } from "../types";
import SettingsScreen from "../screens/SettingsScreen";
import CameraScreen from "../screens/CameraScreen";

const BottomTab = createBottomTabNavigator<RootTabParamList>();

export default function Root() {
  const colorScheme = useColorScheme();

  return (
    <BottomTab.Navigator
      initialRouteName="Scanner"
      screenOptions={({ navigation }) => ({
        tabBarActiveTintColor: Colors[colorScheme].tint,
        tabBarShowLabel: false,
        // headerTransparent: true,
        headerBlurEffect: "regular",
        // headerRight: () => (
        //   <Pressable
        //     onPress={() => navigation.navigate("Settings")}
        //     style={({ pressed }) => ({
        //       opacity: pressed ? 0.5 : 1,
        //     })}
        //   >
        //     <Feather
        //       name="settings"
        //       size={25}
        //       color={Colors[colorScheme].text}
        //       style={{ marginRight: 15 }}
        //     />
        //   </Pressable>
        // ),
      })}
    >
      <BottomTab.Screen
        name="Scanner"
        component={ScannerScreen}
        options={({ navigation }: RootTabScreenProps<"Scanner">) => ({
          title: "Scanner",
          headerTransparent: true,
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <TabBarIcon name="user-check" color={color} />
          ),
        })}
      />
      <BottomTab.Screen
        name="Camera"
        component={CameraScreen}
        options={({ navigation }: RootTabScreenProps<"Camera">) => ({
          title: "Camera",
          headerShown: false,
          headerTransparent: true,
          tabBarIcon: ({ color }) => <TabBarIcon name="camera" color={color} />,
        })}
      />
      <BottomTab.Screen
        name="Settings"
        component={SettingsScreen}
        options={({ navigation }: RootTabScreenProps<"Settings">) => ({
          title: "Settings",
          tabBarIcon: ({ color }) => (
            <TabBarIcon name="settings" color={color} />
          ),
        })}
      />
      {/* <BottomTab.Screen
        name="Chat"
        component={ChatScreen}
        options={{
          title: "Chat",
          tabBarBadge: 2,
          tabBarIcon: ({ color }) => (
            <TabBarIcon name="message-square" color={color} />
          ),
        }}
      /> */}
    </BottomTab.Navigator>
  );
}

export function TabBarIcon(props: {
  name: React.ComponentProps<typeof Feather>["name"];
  color: string;
}) {
  return <Feather size={30} style={{ marginBottom: -3 }} {...props} />;
}
