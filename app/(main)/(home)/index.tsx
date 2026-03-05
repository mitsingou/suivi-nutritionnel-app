import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { Link } from "expo-router";
import FontAwesome from "@expo/vector-icons/FontAwesome";

interface Aliment {
  name: string;
  calories: number;
  proteins: number;
  carbs: number;
  fat: number;
}

const ListeAliments = () => {
  const [aliments, setAliments] = useState<Aliment[]>([]);

  // Charger les aliments
  const fetchAliments = async () => {
    try {
      const storedAliments = await AsyncStorage.getItem("aliments");
      const aliments = storedAliments ? JSON.parse(storedAliments) : [];
      setAliments(aliments);
      console.log("Aliments récupérés :", aliments);
    } catch (error) {
      console.error("Erreur fetch:", error);
    }
  };

  // Recharge la liste quand on revient sur l'écran
  useFocusEffect(
    useCallback(() => {
      fetchAliments();
    }, [])
  );

  // Vider le stockage
  const clearAll = async () => {
    try {
      await AsyncStorage.removeItem("aliments");
      setAliments([]);
      Alert.alert("Succès", "AsyncStorage vidé !");
      console.log("Cleared");
    } catch (error) {
      Alert.alert("Erreur", "Clear échoué");
    }
  };

  return (
    <View style={styles.container}>
      
      <TouchableOpacity
        onPress={clearAll}
        style={{ backgroundColor: "red", padding: 10, marginBottom: 20 }}
      >
        <Text style={{ color: "white" }}>🗑️ Vider AsyncStorage</Text>
      </TouchableOpacity>

      {aliments.length === 0 ? (
        <>
          <FontAwesome
            style={{ marginTop: "60%" }}
            name="cutlery"
            size={24}
            color="grey"
          />
          <Text style={styles.description}>Aucun repas enregistré.</Text>
          <Text style={styles.description2}>
            Commencez par ajouter un repas
          </Text>
        </>
      ) : (
        <FlatList
          data={aliments}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.title}>{item.name}</Text>
              <Text>Calories: {item.calories} kcal</Text>
              <Text>Protéines: {item.proteins} g</Text>
              <Text>Glucides: {item.carbs} g</Text>
              <Text>Lipides: {item.fat} g</Text>
            </View>
          )}
        />
      )}

      <Link
        href="/(main)/add/"
        style={{ position: "absolute", bottom: 20, right: 20 }}
      >
        <FontAwesome
          name="plus-circle"
          size={50}
          color="green"
        />
      </Link>

    </View>
  );
};

export default ListeAliments;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  card: {
    backgroundColor: "#f5f5f5",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
  },
  description: {
    fontSize: 14,
    color: "grey",
    textAlign: "center",
    marginBottom: 10,
    marginTop: 10,
    fontWeight: "600",
  },
  description2: {
    fontSize: 12,
    color: "grey",
    textAlign: "center",
    marginBottom: 5,
    fontWeight: "400",
  },
});