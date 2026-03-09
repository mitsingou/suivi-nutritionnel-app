import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { Link, useRouter } from "expo-router";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { getDb, initDatabase } from "../../services/database";

interface Aliment {
  id: string;
  name: string;
  date: string;
  food: { id: string }[];
}

const ListeAliments = () => {
  const [aliments, setAliments] = useState<Aliment[]>([]);
  const router = useRouter();

  const fetchAliments = async () => {
    try {
      await initDatabase();
      const db = await getDb();

      const meals = await db.getAllAsync<{
        id: string;
        name: string;
        date: string;
      }>("SELECT * FROM meals ORDER BY date DESC, id DESC");

      const mealsWithFoods: Aliment[] = await Promise.all(
        meals.map(async (meal) => {
          const foods = await db.getAllAsync<{ id: string }>(
            "SELECT id FROM meal_foods WHERE meal_id = ?",
            meal.id
          );

          return {
            id: meal.id,
            name: meal.name,
            date: meal.date,
            food: foods,
          };
        })
      );

      setAliments(mealsWithFoods);
      console.log("Aliments récupérés :", mealsWithFoods);
    } catch (error) {
      console.error("Erreur fetch:", error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchAliments();
    }, [])
  );

  const clearAll = async () => {
    try {
      const db = await getDb();
      await db.runAsync("DELETE FROM meal_foods");
      await db.runAsync("DELETE FROM meals");
      setAliments([]);
      Alert.alert("Succès", "Base SQLite vidée !");
      console.log("Cleared");
    } catch (error) {
      Alert.alert("Erreur", "Clear échoué");
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.clearButton} onPress={clearAll}>
        <Text style={styles.clearButtonText}>🗑️ Vider SQLite</Text>
      </TouchableOpacity>

      {aliments.length === 0 ? (
        <>
          <Text style={styles.description}>Aucun repas enregistré.</Text>
          <Text style={styles.description2}>Commencez par ajouter un repas</Text>

          <Link href="/(main)/add" style={styles.addLink}>
            Ajouter un repas
          </Link>
        </>
      ) : (
        <FlatList
          data={aliments}
          keyExtractor={(item, index) => item.id || index.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push(`/(main)/(home)/${item.id}`)}
            >
              <Text style={styles.title}>{item.name}</Text>
              <Text>{item.date.toString()}</Text>
              <Text>{item.food.length} aliment(s)</Text>
            </TouchableOpacity>
          )}
        />
      )}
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
    marginBottom: 15,
    fontWeight: "400",
  },
  clearButton: {
    backgroundColor: "#ef4444",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: "center",
  },
  clearButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  addLink: {
    textAlign: "center",
    color: "#2563eb",
    fontWeight: "bold",
  },
});
