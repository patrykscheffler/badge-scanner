import { Button, StyleSheet } from 'react-native';

import { Text, View } from '../components/Themed';
import { RootTabScreenProps } from '../types';
import QRCodeSvg from "../components/QRCodeSvg";
import useStore from '../stores/useStore';

export default function ScannerScreen({ navigation }: RootTabScreenProps<'Scanner'>) {
  const socket = useStore(state => state.socket);

  return (
    <View style={styles.container}>
      <QRCodeSvg style={{ width: 200, height: 210 }} />
      <Button title="test" onPress={() => {
        if (!socket) return;
        socket.emit("test");
      }}/>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
