import { StatusBar } from "expo-status-bar";
import { Platform, View, Text } from "react-native";
import tw from "twrnc";
import * as Application from 'expo-application';

const SettingsScreen: React.FC = (props) => {
  const status = props.route?.params?.status;

  return (
    <View
      style={tw`flex p-4 text-white`}
    >
      <Text style={tw`text-lg my-2 dark:text-white`}>About app</Text>
      <SettingsBox>
        <SettingsRow>
          <Text style={tw`font-bold dark:text-white`}>Device name</Text>
          <Text style={tw`opacity-70 dark:text-white`}>IDS01</Text>
        </SettingsRow>
        <SettingsRow>
          <Text style={tw`font-bold dark:text-white`}>Client version</Text>
          <Text style={tw`opacity-70 dark:text-white`}>{Application.nativeApplicationVersion}</Text>
        </SettingsRow>
      </SettingsBox>
      

      {/* Use a light status bar on iOS to account for the black space above the modal */}
      <StatusBar style={Platform.OS === "ios" ? "light" : "auto"} />
    </View>
  );
}

const SettingsBox: React.FC = ({ children }) => (
  <View style={tw`bg-white dark:bg-neutral-900 rounded-2`}>
    {children}
  </View>
);

const SettingsRow: React.FC = ({ children }) => (
  <View style={tw`border-b p-4 flex flex-row justify-between`}>
    {children}
  </View>
)

export default SettingsScreen;