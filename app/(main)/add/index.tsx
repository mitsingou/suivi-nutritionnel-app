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
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Button } from "react-native";
import { Link, useRouter } from "expo-router";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import FontAwesome from "@expo/vector-icons/FontAwesome";

interface Food {
  id?: string;
  code?: number;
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

// ToggleButton ORIGINAL pour les types de repas (simple texte)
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
      onPress={() => onPress(title)}
      style={{
        backgroundColor: isSelected ? "green" : "white",
        padding: 10,
        borderRadius: 5,
        alignItems: "center",
      }}
    >
      <Text style={{ color: isSelected ? "white" : "gray" }}>{title}</Text>
    </TouchableOpacity>
  );
};

// ProductToggleButton SANS ICÔNE PLUS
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
        backgroundColor: isSelected ? "green" : "white",
        padding: 5,
        borderRadius: 8,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        borderWidth: 1,
        borderColor: "#ddd",
      }}
    >
      {children}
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
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(
    new Set(),
  );
  const [foods, setFoods] = useState<Food[]>([]);

  const truncateName = (name: string, maxLength: number = 25): string => {
    return name.length > maxLength
      ? name.substring(0, maxLength) + "..."
      : name;
  };

  const router = useRouter();

  const goToScanner = () => {
    router.push("/add/camera");
  };

  const goToDetails = useCallback(
    (code: number) => {
      router.push(`/(main)/home/${code}`);
    },
    [router],
  );


  const saveFood = async (product: Food) => {
  try {
    // Lire les données existantes
    const storedAliments = await AsyncStorage.getItem("aliments");

    // Convertir JSON -> tableau
    let aliments = [];
    
    if (storedAliments !== null) {
      aliments = JSON.parse(storedAliments);
    }

    // Créer le produit à enregistrer
    const newProduct = {
      name:
        product.product_name_fr ||
        product.product_name_en ||
        product.product_name ||
        "Nom inconnu",
      calories: product.calories ?? 0,
      proteins: product.proteins ?? 0,
      carbs: product.carbs ?? 0,
      fat: product.fat ?? 0,
    };

    // Ajouter le produit
    aliments.push(newProduct);

    // Sauvegarder dans le JSON
    await AsyncStorage.setItem("aliments", JSON.stringify(aliments));
    console.log("Aliments avant ajout:", aliments);

    console.log("Produit ajouté dans le fichier JSON !");
  } catch (error) {
    console.error("Erreur lors de l'enregistrement du produit :", error);
  }
};

  const deleteFood = async (code: number) => {
    try {
      await AsyncStorage.removeItem(`food_${code}`);
      setFoods((prevFoods) => prevFoods.filter((food) => food.code !== code));
      console.log(`Food with code ${code} deleted`);
    } catch (error) {
      console.error("Error deleting food:", error);
    }
  };

  const saveMeals = async (meal: Meals) => {
    try {
      const storedMeals = await AsyncStorage.getItem("meals");
      let meals: Meals[] = storedMeals ? JSON.parse(storedMeals) : [];
      
      const newMeal = {
        id: meal.id,
        name: meal.name,
        date: meal.date,
        food: meal.food,
      };

      meals.push(newMeal);
      await AsyncStorage.setItem("meals", JSON.stringify(meals));
      console.log("Meal saved:", newMeal);
    } catch (error) {
      console.error("Error saving meal:", error);
    }
  };

  const saveProduct = async (product: Food) => {
    try {
      const jsonValue = JSON.stringify(product);
      await AsyncStorage.setItem(`food_${product.code}`, jsonValue);
      console.log("Product saved:", product);
    } catch (error) {
      console.error("Error saving product:", error);
    }
  };

  


  const handleMealTypeSelect = (title: string) => {
    const mealType = title as "Petit-Déjeuner" | "Déjeuner" | "Dîner" | "Snack";
    setSelectedMealType((prev) => (prev === mealType ? null : mealType));
  };

  const toggleProductSelection = (code: number) => {
    const codeStr = String(code);
    setSelectedProducts((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(codeStr)) {
        newSet.delete(codeStr);
      } else {
        newSet.add(codeStr);
      }
      return newSet;
    });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValeur(valeur);
    }, 6000);
    return () => clearTimeout(timer);
  }, [valeur]);

  const fetchRepas = useCallback(async (searchTerm: string) => {
    if (!searchTerm || searchTerm.length < 2) {
      setRepas(null);
      return;
    }

    setLoading(true);
    try {
      const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(searchTerm)}&search_simple=1&action=process&json=1&fields=code,product_name,product_name_fr,product_name_en,brands,nutriments,image_url,nutriscore_grade&page_size=10`;

      const response = await fetch(url, {
        headers: {
          "User-Agent":
            "suivi-nutritionnel/1.0 (ReactNative; cpmitsingou@glail.com)",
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
          placeholder="Rechercher un produit "
          value={valeur}
          onChangeText={setValeur}
          style={{
            borderWidth: 1,
            borderColor: "#ccc",
            padding: 10,
            borderRadius: 5,
            marginBottom: 20,
            width: "80%",
            height: 40,
            backgroundColor: "#fff",
          }}
        />
        <TouchableOpacity onPress={goToScanner}>
          <MaterialCommunityIcons
            name="barcode-scan"
            size={40}
            style={{ marginBottom: 20 }}
            color="green"
          />
        </TouchableOpacity>
      </View>

      {loading && <Text>Recherche en cours...</Text>}

      {repas && repas.products && repas.products.length > 0 && (
        <View style={{ flex: 1, marginBottom: 20 }}>
          <Text style={[styles.titre, { marginBottom: 10 }]}>
            
          </Text>
          <FlatList
            data={repas.products}
             keyExtractor={(item, index) => String(item.code || item.id || index)}
            renderItem={({ item }) => {
              const productName =
                item.product_name_fr ||
                item.product_name_en ||
                item.product_name ||
                "Nom inconnu";

              const isSelected = selectedProducts.has(String(item.code));

              return (
                
                <ProductToggleButton
                  isSelected={isSelected}
                  onPress={() =>
                    item.code && toggleProductSelection(item.code!)
                  }
                >
                  <Image
                    source={{ uri: item.image_url }}
                    style={{ width: 40, height: 40, borderRadius: 8 }}
                  />

                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "bold",
                        color: isSelected ? "white" : "black",
                      }}
                    >
                      {truncateName(productName)}
                    </Text>
                    <Text
                      style={{
                        fontSize: 10,
                        color: isSelected ? "rgba(255,255,255,0.8)" : "#666",
                      }}
                    >
                      {item.brands || "Marque inconnue"} •{" "}
                      {item.nutriments?.["energy-kcal"]?.toFixed(0) || 'N/A'} kcal
                    </Text>
                    </View>
                    <Pressable
                      key={item.code}
                      style={{ marginLeft: "auto" }}
                      onPress={() => {
                        saveFood(item.code ? { ...item, code: item.code } : item);
                        console.log("Produit sauvegardé:", item);
                      }}
                    >
                      <FontAwesome name="plus-circle" size={24} color="green" />
                    </Pressable>
                  
                </ProductToggleButton>
                
              );
            }}
          />
        </View>
      )}

      <Pressable
        style={({ pressed }) => [
          styles.buttonValidation,
          pressed && styles.buttonPressed,
        ]}
        onPress={() => {
          const mealData = {
            id: String(Date.now()),
            name: selectedMealType || "Petit-Déjeuner",
            date: new Date().toISOString(),
            food: repas?.products.filter((product) =>
              selectedProducts.has(String(product.code)),
            ) || [],
          };
          console.log("Repas sauvegardé:", mealData);
          saveMeals(mealData);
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
    fontWeight: "200",
  },
  SearchFood: {
    display: "flex",
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "space-between",
  },
});
