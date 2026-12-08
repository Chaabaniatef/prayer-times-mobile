/**
 * Écran affiché au lancement qui suit un plantage JavaScript : montre l'erreur enregistrée
 * (à envoyer au développeur). Au lancement suivant, l'app redémarre normalement.
 */
import { ScrollView, StyleSheet, Text } from 'react-native';

export function CrashScreen({ text }: { text: string }) {
  return (
    <ScrollView contentContainerStyle={styles.box}>
      <Text style={styles.title}>L'app s'est fermée sur une erreur</Text>
      <Text style={styles.sub}>Faites une capture de cet écran, puis fermez et rouvrez l'app.</Text>
      <Text style={styles.text} selectable>
        {text}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  box: { flexGrow: 1, justifyContent: 'center', padding: 24, paddingTop: 60, backgroundColor: '#111A45' },
  title: { color: '#FFFFFF', fontSize: 20, marginBottom: 6 },
  sub: { color: '#FFFFFF', fontSize: 13, opacity: 0.8, marginBottom: 16 },
  text: { color: '#FFE29A', fontSize: 12 },
});
