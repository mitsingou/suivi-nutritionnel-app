import { View, Text, StyleSheet, Image } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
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

interface Meals {
  id: string;
  name: "Petit-Déjeuner" | "Déjeuner" | "Dîner" | "Snack";
  date: string;
  food: Food[];
}

export default function ProductDetails() {
  const { id } = useLocalSearchParams();
  const [product, setProduct] = useState<Meals | null>(null);

   const truncatedName = (brands: string, maxLength: number = 25): string => {
    return brands.length > maxLength
      ? brands.substring(0, maxLength) + "..."
      : brands;
  };

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const db = await getDb();
        const mealId = `${id}`;

        const results = await db.getAllAsync<Meals>(
          "SELECT * FROM meals inner join meal_foods on meals.id = meal_foods.meal_Id WHERE meals.id = ?",
          mealId,
        );

        const foodResults = await db.getAllAsync<Food>(
          `SELECT id, product_name, brands, image_url, nutriscore_grade, calories, proteins, carbs, fat
           FROM meal_foods
           WHERE meal_id = ?`,
          mealId,
        );

        console.log(
          "Résultats de la requête :",
          results.map((result) => result),
        );
        console.log(
          "Résultats des aliments :",
          foodResults.map((result) => result),
        );
        if (results.length > 0) {
          setProduct({ ...results[0], food: foodResults });
        }
      } catch (error) {
        console.error("Erreur fetch:", error);
      }
    };

    fetchProductDetails();
  }, [id]);

  if (!product) {
    return (
      <View style={styles.container}>
        <Text>Chargement...</Text>
      </View>
    );
  } else {
    return (
      <View style={styles.container}>
        <View>
          <Text style={styles.foodItem}>{product.name}</Text>
          <Text style={styles.foodItemDate}>{product.date}</Text>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 10,
            display: "flex",
            gap: 10,
            justifyContent: "flex-start",
            flexWrap: "wrap",
            backgroundColor: "white",
          }}
        >
          <Image
            source={{ uri: product.food[0].image_url }}
            style={{ width: 50, height: 50, borderRadius: 5 }}
          />

          <Text style={styles.foodItem}>
            {product.food[0].product_name ||
              product.food[0].product_name_fr ||
              product.food[0].product_name_en ||
              "Inconnu"}
            {"\n"}
            {truncatedName(product.food[0].brands || "Inconnu")}
          </Text>
          <Text>
            Nutriscore :{" "}
            {product.food[0].nutriscore_grade
              ? product.food[0].nutriscore_grade.toUpperCase()
              : "Inconnu"}  
          </Text>
        </View>
        <View
          style={{
            display: "flex",
            flexDirection: "row",
            gap: 20,
            alignItems: "center",
            justifyContent: "space-around",
            flexWrap: "nowrap",
          }}
        >
          <Text style={styles.foodItemCalories}>
            {(product.food[0].calories || 0).toFixed(1)} Kcal {"\n"} Calories
          </Text>
          <Text style={styles.foodItemProteins}>
            {(product.food[0].proteins || 0).toFixed(1)} g {"\n"} Protéines
          </Text>
          <Text style={styles.foodItemCarbs}>
            {(product.food[0].carbs || 0).toFixed(1)} g {"\n"} Glucides
          </Text>
          <Text style={styles.foodItemFat}>
            {(product.food[0].fat || 0).toFixed(1)} g {"\n"} Lipides
          </Text>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#e9e9e9",
  },

  foodItem: {
    marginBottom: 10,
    fontWeight: "bold",
    fontSize: 14,
  },
  foodItem2: {
    marginBottom: 10,
    fontSize: 12,
  },
  foodItemDate: {
    marginBottom: 10,
    fontSize: 8,
  },
  foodItemCalories: {
    color: "#44ef4a",
    fontWeight: "bold",
    borderColor: "#44ef4a",
    borderWidth: 0.5,
    borderRadius: 8,
    fontSize: 10,
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    padding: 5,
  },
  foodItemProteins: {
    color: "#444def",
    fontWeight: "bold",
    borderColor: "#444def",
    borderWidth: 0.5,
    borderRadius: 8,
    fontSize: 10,
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    padding: 5,
  },
  foodItemCarbs: {
    color: "#efc444",
    fontWeight: "bold",
    borderColor: "#efc444",
    borderWidth: 0.5,
    borderRadius: 8,
    fontSize: 10,
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    padding: 5,
  },
  foodItemFat: {
    color: "#ef4444",
    fontWeight: "bold",
    borderColor: "#ef4444",
    borderWidth: 0.5,
    borderRadius: 8,
    fontSize: 10,
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    padding: 5,
  },
});
