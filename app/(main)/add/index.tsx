import { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  TextInput,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { getDb, initDatabase } from "../../services/database";

interface Food {
  mealID?: string;
  id?: string | number;
  code?: string;
  product_name?: string;
  product_name_fr?: string;
  product_name_en?: string;
  brands?: string;
  nutriments?: {
    "energy-kcal"?: number;
    proteins?: number;
    carbohydrates?: number;
    fat?: number;
  };
  image_url?: string;
  nutriscore_grade?: string;
  calories?: number;
  proteins?: number;
  carbs?: number;
  fat?: number;
}

interface RepasData {
  products: Food[];
}

interface Meals {
  id: string;
  name: "Petit-Déjeuner" | "Déjeuner" | "Dîner" | "Snack";
  date: string;
  food: Food[];
}

const ToggleButton = ({
  title,
  isSelected,
  onPress,
}: {
  title: string;
  isSelected: boolean;
  onPress: (title: string) => void;
}) => {
  return (
    <TouchableOpacity
      onPress={() => {
        onPress(title);
        const mealType = title as
          | "Petit-Déjeuner"
          | "Déjeuner"
          | "Dîner"
          | "Snack";
        console.log(`type repas toogleButton: ',${mealType} sélectionné`);        
      }}
      style={{
        backgroundColor: isSelected ? "green" : "white",
        padding: 10,
        borderRadius: 5,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#ddd",
      }}
    >
      <Text style={{ color: isSelected ? "white" : "black" }}>{title}</Text>
    </TouchableOpacity>
  );
};

export default function Search() {
  const [repas, setRepas] = useState<RepasData | null>(null);
  const [valeur, setValeur] = useState("");
  const [debouncedValeur, setDebouncedValeur] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<
    "Petit-Déjeuner" | "Déjeuner" | "Dîner" | "Snack" | null
  >(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null,
  );
  const [recordedMeals, setRecordedMeals] = useState<Meals[]>([]);
  const [recordedFoods, setRecordedFoods] = useState<Food[]>([]);

  const router = useRouter();

  useEffect(() => {
    initDatabase();
  }, []);

  const truncateName = (name: string, maxLength: number = 25): string => {
    return name.length > maxLength
      ? name.substring(0, maxLength) + "..."
      : name;
  };

  const goToScanner = () => {
    router.push("/(main)/add/camera");
  };

  /*const foodId = async (meal_food: Food) => {
    try {
      const db = await getDb();
      const idFood = String(meal_food.id);
      const result = await db.getAllAsync(
        "SELECT * FROM meal_foods WHERE id = ?",
        idFood,
      );
      for (const row of result) {
        const food = row as Food;
        console.log("Aliment sélection:", {
          id: food.id,
          product_name: food.product_name,
          brands: food.brands,
          image_url: food.image_url,
          nutriscore_grade: food.nutriscore_grade,
          calories: food.calories,
          proteins: food.proteins,
          carbs: food.carbs,
          fat: food.fat,
        });
      }
    } catch (error) {
      console.error("Error fetching selected food:", error);
    }
  };*/

  const mealFoodList = async (meal_food: Meals) => {
    try {
      const db = await getDb();
      const id = new Date(Date.now()).toISOString().split("T")[0];
      const name = selectedMealType;
      const date = new Date(Date.now()).toISOString().split("T")[0];
      const results = await db.getAllAsync(
        "SELECT * FROM meals WHERE  substr(meal_id, 1, 10) = ?",        
        id,
        
      );
      console.log("id:", id, "name : ", name);
      console.log("results:", results.length);
      for (const row of results) {
        const meal = row as Meals;
        console.log("meal row:", meal);
        console.log(
          "nom aliment:",
          meal.food[0]?.product_name ||
            meal.food[0]?.product_name_fr ||
            meal.food[0]?.product_name_en ||
            "N/A",
        );
      }

      setRecordedFoods([...recordedFoods, meal_food]);
      return results;
    } catch (error) {
      console.error("Error saving food:", error);
    }
    return meal_food;
  };

  const ProductToggleButton = ({
    isSelected,
    onPress,
    children,
  }: {
    isSelected: boolean;
    onPress: () => void;
    children: React.ReactNode;
  }) => {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={{
          backgroundColor: isSelected ? "#dff7df" : "white",
          padding: 8,
          borderRadius: 8,
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          borderWidth: 1,
          borderColor: isSelected ? "green" : "#ddd",
          marginBottom: 10,
        }}
      >
        {children}
      </TouchableOpacity>
    );
  };

  const saveMeals = async (meal: Meals) => {
    try {
      const db = await getDb();

      const mealId = new Date(Date.now()).toISOString();
      const date = new Date(Date.now()).toISOString().split("T")[0];

      await db.runAsync(
        "INSERT INTO meals (id, name, date) VALUES (?, ?, ?)",
        mealId,
        meal.name,
        date,
      );

      for (const product of meal.food) {
        const productName =
          product.product_name_fr ||
          product.product_name_en ||
          product.product_name ||
          "Nom inconnu";

        await db.runAsync(
          `INSERT INTO meal_foods
          (id, meal_id, product_name, brands, image_url, nutriscore_grade, calories, proteins, carbs, fat)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          `${mealId}-${String(product.code || product.id || Math.random())}`,
          mealId,
          productName,
          product.brands || "Marque inconnue",
          product.image_url || "",
          product.nutriscore_grade || "N/A",
          product.nutriments?.["energy-kcal"] || 0,
          product.nutriments?.proteins || 0,
          product.nutriments?.carbohydrates || 0,
          product.nutriments?.fat || 0,
        );
      }

      Alert.alert("Succès", "Repas enregistré !");
      setRecordedMeals([...recordedMeals, meal]);
      setSelectedMealType(null);
      setSelectedProductId(null);
      router.push("/(main)/(home)");
    } catch (error) {
      console.error("Error saving meal:", error);
      Alert.alert("Erreur", "Impossible d'enregistrer le repas");
    }
  };

  const handleMealTypeSelect = (title: string) => {
    const mealType = title as "Petit-Déjeuner" | "Déjeuner" | "Dîner" | "Snack";
    console.log(`Type d'aliment sélectionné en pressant: ${mealType}`);
    setSelectedMealType((prev) => (prev === mealType ? null : mealType));
  };

  const toggleProductSelection = (id: string) => {
    setSelectedProductId((prev) => (prev === id ? null : id));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValeur(valeur);
    }, 1000);
    return () => clearTimeout(timer);
  }, [valeur]);

  const fetchRepas = useCallback(async (searchTerm: string) => {
    if (!searchTerm || searchTerm.length < 2) {
      setRepas(null);
      return;
    }

    setLoading(true);
    try {
      const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
        searchTerm,
      )}&search_simple=1&action=process&json=1&fields=code,product_name,product_name_fr,product_name_en,brands,nutriments,image_url,nutriscore_grade&page_size=10`;

      const response = await fetch(url, {
        headers: {
          "User-Agent": "suivi-nutritionnel/1.0 (ReactNative)",
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      setRepas(data);

      const productName =
        data.products?.[0]?.product_name_fr ||
        data.products?.[0]?.product_name_en ||
        data.products?.[0]?.product_name ||
        "Nom inconnu";

      console.log("Résultats:", truncateName(productName));
    } catch (error) {
      console.error("Erreur fetch:", error);
      setRepas(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRepas(debouncedValeur);
  }, [debouncedValeur, fetchRepas]);

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Type de repas</Text>

      <View style={styles.typeRepas}>
        <ToggleButton
          title="Petit-Déjeuner"
          isSelected={selectedMealType === "Petit-Déjeuner"}
          onPress={handleMealTypeSelect}
        />
        <ToggleButton
          title="Déjeuner"
          isSelected={selectedMealType === "Déjeuner"}
          onPress={handleMealTypeSelect}
        />
        <ToggleButton
          title="Dîner"
          isSelected={selectedMealType === "Dîner"}
          onPress={handleMealTypeSelect}
        />
        <ToggleButton
          title="Snack"
          isSelected={selectedMealType === "Snack"}
          onPress={handleMealTypeSelect}
        />
      </View>

      <Text style={styles.titre}>Rechercher un aliment</Text>



      <View style={styles.SearchFood}>
        <TextInput
          placeholder="Ex: banane, yaourt, pain..."
          value={valeur}
          onChangeText={setValeur}
          style={styles.input}
        />

        <TouchableOpacity onPress={goToScanner} style={styles.cameraButton}>
          <FontAwesome name="camera" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {loading && <Text style={styles.loading}>Recherche en cours...</Text>}

      


      {repas && repas.products && repas.products.length > 0 && (
        <FlatList
          data={repas.products}
          keyExtractor={(item, index) => String(item.code || item.id || index)}
          renderItem={({ item, index }) => {
            const productName =
              item.product_name_fr ||
              item.product_name_en ||
              item.product_name ||
              "Nom inconnu";

            const itemId = String(item.code || item.id || index);
            const isSelected = selectedProductId === itemId;

            return (
              <ProductToggleButton
                isSelected={isSelected}
                onPress={() => {
                  toggleProductSelection(itemId);

                  if (!selectedMealType) {
                    alert("Veuillez sélectionner un type de repas");
                    return;
                  }
                }}
              >
                <View style={styles.productRow}>
                  {item.image_url ? (
                    <Image
                      source={{ uri: item.image_url }}
                      style={styles.image}
                    />
                  ) : (
                    <View style={styles.imagePlaceholder}>
                      <MaterialCommunityIcons
                        name="food-apple-outline"
                        size={24}
                        color="#999"
                      />
                    </View>
                  )}

                  <View style={styles.productInfos}>
                    <Text style={styles.productTitle}>
                      {truncateName(productName)}
                    </Text>
                    <Text style={styles.productSubtitle}>
                      {item.brands || "Marque inconnue"} •{" "}
                      {item.nutriments?.["energy-kcal"]?.toFixed(0) || "N/A"}{" "}
                      kcal
                    </Text>
                  </View>

                  <FontAwesome
                    name={isSelected ? "check-circle" : "circle-thin"}
                    size={22}
                    color={isSelected ? "green" : "#999"}
                  />
                </View>
              </ProductToggleButton>
            );
          }}
        />
      )}

      <Pressable
        style={({ pressed }) => [
          styles.buttonValidation,
          pressed && styles.buttonPressed,
        ]}
        onPress={() => {
          if (!selectedMealType || !selectedProductId) {
            alert("Veuillez sélectionner un type de repas et un produit");
            return;
          }

          const mealData: Meals = {
            id: String(Date.now()),
            name: selectedMealType,
            date: new Date().toISOString(),
            food:
              repas?.products.filter((product, index) => {
                const itemId = String(product.code || product.id || index);
                return selectedProductId === itemId;
              }) || [],
          };

          console.log("Repas sauvegardé:", mealData.name, mealData.food);
          saveMeals(
            mealData.food.length > 0 ? mealData : { ...mealData, food: [] },
          );
        }}
      >
        <Text style={styles.buttonValidationText}>Valider le repas</Text>
      </Pressable>
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#e9e9e9" },
  titre: { fontSize: 16, fontWeight: "bold", marginBottom: 15 },
  typeRepas: {
    marginBottom: 20,
    display: "flex",
    flexDirection: "row",
    gap: 10,
    justifyContent: "space-between",
    flexWrap: "wrap",
  },
  buttonPressed: {
    opacity: 0.7,
    backgroundColor: "green",
  },
  buttonValidation: {
    position: "absolute",
    bottom: 5,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: "#34C759",
    borderRadius: 8,
    alignSelf: "center",
    width: "100%",
    alignItems: "center",
  },
  buttonValidationText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  SearchFood: {
    display: "flex",
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  input: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  cameraButton: {
    backgroundColor: "#111",
    padding: 12,
    borderRadius: 8,
  },
  loading: {
    marginBottom: 10,
    color: "grey",
  },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  productInfos: {
    flex: 1,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: "bold",
  },
  productSubtitle: {
    fontSize: 12,
    color: "grey",
  },
  image: {
    width: 45,
    height: 45,
    borderRadius: 8,
    backgroundColor: "#eee",
  },
  imagePlaceholder: {
    width: 45,
    height: 45,
    borderRadius: 8,
    backgroundColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
  },
  description: {
    fontSize: 14,
    color: "grey",
  },
});
