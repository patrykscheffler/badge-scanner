import { Button } from 'react-native';
import tw from "twrnc";

import { View } from '../components/Themed';
import { RootTabScreenProps } from '../types';
import QRCodeSvg from "../components/QRCodeSvg";
import useStore from '../stores/useStore';
import StatusBar from '../components/StatusBar';

export default function ScannerScreen({ navigation }: RootTabScreenProps<'Scanner'>) {
  const socket = useStore(state => state.socket);

  return (
    <View style={tw`flex-1 items-center justify-center`}>
      <QRCodeSvg style={{ width: 200, height: 220 }} />
      <Button title="test" onPress={() => {
        if (!socket) return;
        socket.emit("test");
      }}/>
      <StatusBar />
    </View>
  );
}