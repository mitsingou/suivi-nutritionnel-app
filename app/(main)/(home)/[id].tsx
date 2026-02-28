import { View, Text, StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";


export default function ProductDetails() {
  const { id } = useLocalSearchParams();
  return (
    <View style={styles.container}>
      <Text style={styles.titre}>para</Text>
      <Text style={styles.id}>Nom du produit : {id}</Text>
      <Text style={styles.id}>Informations nutritionnelles : ...</Text>
      <Text style={styles.id}>Ingrédients : ...</Text>
      <Text style={styles.id}>Autres détails : ...</Text>
      <Text style={styles.id}>...</Text>
      <Text style={styles.id}>...</Text>
    </View>
  );
}    

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#e9e9e9" },
  titre: { fontSize: 16, fontWeight: "bold", marginBottom: 20 },
  id: { fontSize: 14, color: "grey" },
});