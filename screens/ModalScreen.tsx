import { StatusBar } from 'expo-status-bar';
import { Platform, View, Text } from 'react-native';
import tw from "twrnc";

export default function ModalScreen() {
  return (
    <View style={tw`flex-1 bg-green-500 justify-center items-center`}>
      <Text style={tw`text-lg font-bold text-white`}>Success</Text>

      {/* Use a light status bar on iOS to account for the black space above the modal */}
      <StatusBar style={Platform.OS === 'ios' ? 'light' : 'auto'} />
    </View>
  );
}
