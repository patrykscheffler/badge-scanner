import { StatusBar } from "expo-status-bar";
import { Platform, View, Text, ScrollView } from "react-native";
import tw from "twrnc";
import * as Application from "expo-application";
import useStore from "../stores/useStore";

const SettingsScreen: React.FC = () => {
  const device = useStore((state) => state.device);

  return (
    <ScrollView style={tw`flex p-4 text-white`}>
      <View style={tw`py-10`}>
        <TextHeader>About app</TextHeader>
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
            <TextValue>
              Krajowy Festiwal Polskiej Piosenki - Opole 2022
            </TextValue>
          </SettingsRow>
          <SettingsRow>
            <TextLabel>Accredited</TextLabel>
            <TextValue>1242</TextValue>
          </SettingsRow>
          <SettingsRow>
            <TextLabel>DB updated</TextLabel>
            <TextValue>12.06.2022 10:23</TextValue>
          </SettingsRow>
        </SettingsBox>
      </View>

      {/* Use a light status bar on iOS to account for the black space above the modal */}
      <StatusBar style={Platform.OS === "ios" ? "light" : "auto"} />
    </ScrollView>
  );
};

const SettingsBox: React.FC = ({ children }) => (
  <View style={tw`bg-white dark:bg-neutral-900 rounded-2`}>{children}</View>
);

const SettingsRow: React.FC = ({ children }) => (
  <View
    style={tw`border-b border-neutral-100 dark:border-black p-4 flex flex-row justify-between`}
  >
    {children}
  </View>
);

const TextLabel: React.FC = ({ children }) => (
  <Text style={tw`font-bold dark:text-white`}>{children}</Text>
);

const TextValue: React.FC = ({ children }) => (
  <Text style={tw`opacity-70 dark:text-white w-1/2 text-right`}>
    {children}
  </Text>
);

const TextHeader: React.FC = ({ children }) => (
  <Text style={tw`text-lg mt-8 mb-2 dark:text-white`}>{children}</Text>
);

export default SettingsScreen;
