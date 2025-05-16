import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
  Button,
} from "react-native";
import tw, { useAppColorScheme } from "twrnc";
import * as Application from "expo-application";
import { Feather } from "@expo/vector-icons";
import { format, parseISO } from "date-fns";

import useStore from "../stores/useStore";
import { resetDatabase } from "../database/db";

const SettingsScreen: React.FC = () => {
  const event = useStore((state) => state.event);
  const device = useStore((state) => state.device);
  const database = useStore((state) => state.database);
  const theme = useStore((state) => state.theme);
  const setTheme = useStore((state) => state.setTheme);

  const [_colorScheme, _toggleColorScheme, setColorScheme] =
    useAppColorScheme(tw);
  const systemTheme = useColorScheme();

  const onThemeChange = (theme: null | "dark" | "light") => {
    setTheme(theme);
    setColorScheme(theme || systemTheme);
  };

  return (
    <ScrollView style={tw`flex text-white`}>
      <View style={tw`px-4 pb-4`}>
        <TextHeader>App</TextHeader>
        <SettingsBox>
          <SettingsRow>
            <TextLabel>Device name</TextLabel>
            <TextValue>{device?.name}</TextValue>
          </SettingsRow>
          <SettingsRow>
            <TextLabel>Device description</TextLabel>
            <TextValue>{device?.description}</TextValue>
          </SettingsRow>
          <SettingsRow>
            <TextLabel>Client version</TextLabel>
            <TextValue>{Application.nativeApplicationVersion}</TextValue>
          </SettingsRow>
        </SettingsBox>

        <TextHeader>Event</TextHeader>
        <SettingsBox>
          <SettingsRow>
            <TextLabel>Event name</TextLabel>
            <TextValue>{event?.name}</TextValue>
          </SettingsRow>
          <SettingsRow>
            <TextLabel>Users</TextLabel>
            <TextValue>{database?.users}</TextValue>
          </SettingsRow>
          <SettingsRow>
            <TextLabel>Last sync</TextLabel>
            <TextValue>
              {database?.lastUpdate &&
                format(
                  typeof database.lastUpdate === "string"
                    ? parseISO(database.lastUpdate)
                    : database?.lastUpdate,
                  "dd.MM.yy H:mm"
                )}
            </TextValue>
          </SettingsRow>
        </SettingsBox>

        <TextHeader>Theme</TextHeader>
        <SettingsBox>
          <TouchableOpacity onPress={() => onThemeChange(null)}>
            <SettingsRow>
              <TextLabel>System</TextLabel>
              {theme === null && (
                <Feather
                  style={tw`text-black dark:text-white`}
                  size={16}
                  name="check"
                />
              )}
            </SettingsRow>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onThemeChange("light")}>
            <SettingsRow>
              <TextLabel>Light</TextLabel>
              {theme === "light" && (
                <Feather
                  style={tw`text-black dark:text-white`}
                  size={16}
                  name="check"
                />
              )}
            </SettingsRow>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onThemeChange("dark")}>
            <SettingsRow>
              <TextLabel>Dark</TextLabel>
              {theme === "dark" && (
                <Feather
                  style={tw`text-black dark:text-white`}
                  size={16}
                  name="check"
                />
              )}
            </SettingsRow>
          </TouchableOpacity>
        </SettingsBox>

        <TextHeader>Debug</TextHeader>
        <SettingsBox>
          <Button title="Reset" onPress={resetDatabase} />
        </SettingsBox>
      </View>

      {/* Use a light status bar on iOS to account for the black space above the modal */}
      {/* <StatusBar style={Platform.OS === "ios" ? "light" : "auto"} /> */}
    </ScrollView>
  );
};

const SettingsBox: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View style={tw`bg-white dark:bg-neutral-900 rounded-2`}>{children}</View>
);

const SettingsRow: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View
    style={tw`border-b border-neutral-100 dark:border-black p-4 flex flex-row justify-between`}
  >
    {children}
  </View>
);

const TextLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Text style={tw`font-bold dark:text-white`}>{children}</Text>
);

const TextValue: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Text style={tw`opacity-70 dark:text-white w-1/2 text-right`}>
    {children}
  </Text>
);

const TextHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Text style={tw`text-lg mt-8 mb-2 dark:text-white`}>{children}</Text>
);

export default SettingsScreen;
