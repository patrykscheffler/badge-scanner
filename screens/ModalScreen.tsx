import { StatusBar } from "expo-status-bar";
import React from "react";
import { Platform, View, Text, Image } from "react-native";
import tw from "twrnc";

import { RootStackScreenProps } from "../types";

export default function ModalScreen({
  navigation,
  route,
}: RootStackScreenProps<"Modal">) {
  const status = route?.params?.status;

  // Close modal timeout
  React.useEffect(() => {
    const timer = setTimeout(() => {
      navigation.goBack();
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View
      style={[
        tw`flex-1 justify-center items-center`,
        tw.style({
          "bg-green-500": status === "positive",
          "bg-yellow-500": status === "warning",
          "bg-red-500": status === "forbidden",
        }),
      ]}
    >
      {status === "positive" && (
        <Text style={tw`text-12 text-center text-white font-bold`}>OK</Text>
      )}
      {status === "forbidden" && (
        <Text style={tw`text-12 text-center text-white font-bold`}>
          NO ACCESS
        </Text>
      )}
      {status === "warning" && [
        <View key="pl" style={tw`flex flex-row items-center`}>
          <Image
            style={tw`w-8 h-8 mr-5 justify-center`}
            source={require("../assets/images/flags/pl.png")}
          />
          <Text style={tw`w-3/5 font-bold text-white text-xl`}>
            Proszę skontaktuj się z Biurem Akredytacji
          </Text>
        </View>,
        <View key="en" style={tw`flex flex-row items-center mt-5`}>
          <Image
            style={tw`w-8 h-8 mr-5 justify-center`}
            source={require("../assets/images/flags/en.png")}
          />
          <Text style={tw`w-3/5 font-bold text-white text-xl`}>
            Please contact the Accreditation Office
          </Text>
        </View>,
        <View key="ru" style={tw`flex flex-row items-center mt-5`}>
          <Image
            style={tw`w-8 h-8 mr-5 justify-center`}
            source={require("../assets/images/flags/ru.png")}
          />
          <Text style={tw`w-3/5 font-bold text-white text-xl`}>
            Пожалуйста, свяжитесь с офисом аккредитации
          </Text>
        </View>,
      ]}

      {/* Use a light status bar on iOS to account for the black space above the modal */}
      {/* <StatusBar style={Platform.OS === "ios" ? "light" : "auto"} /> */}
    </View>
  );
}
