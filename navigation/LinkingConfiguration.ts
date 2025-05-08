/**
 * Learn more about deep linking with React Navigation
 * https://reactnavigation.org/docs/deep-linking
 * https://reactnavigation.org/docs/configuring-links
 */

import { LinkingOptions } from "@react-navigation/native";
import * as Linking from "expo-linking";

import { RootStackParamList } from "../types";

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [Linking.createURL("/")],
  config: {
    screens: {
      Root: {
        screens: {
          Scanner: {
            screens: {
              ScannerScreen: "scanner",
            },
          },
          Camera: {
            screens: {
              CameraScreen: "camera",
            },
          },
          Chat: {
            screens: {
              ChatScreen: "chat",
            },
          },
          Settings: {
            screens: {
              SettingsScreen: "settings",
            },
          },
        },
      },
      Modal: "modal",
      Settings: "settings",
      NotFound: "*",
    },
  },
};

export default linking;
