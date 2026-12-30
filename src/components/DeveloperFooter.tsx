import { StyleSheet, Text, View } from 'react-native';

export function DeveloperFooter() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Developed by Vish Pepala</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingTop: 10,
    marginTop: 16,
  },
  text: {
    color: '#A0AAA4',
    fontSize: 11,
    textAlign: 'center',
  },
});
