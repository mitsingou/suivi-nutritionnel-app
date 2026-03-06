import { View, Text, StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useEffect,useState } from "react";

interface Product {
  product_name_fr?: string;
  product_name_en?: string;
  brands?: string;
  nutriments?: {
    [key: string]: number;
    
  };
  nutriscore_grade?: string;

}

export default function ProductDetails() {
  const { id } = useLocalSearchParams();
  const [product, setProduct] = useState<Product | null>(null);

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const response = await fetch(`https://world.openfoodfacts.org/api/v0/product/${id}.json`);
        const data = await response.json();
        setProduct(data.product);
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
        <Text style={styles.title}>{product.product_name_fr || product.product_name_en || "Nom inconnu"}</Text>
        <Text>Marque: {product.brands}</Text>
        <Text>Nutriscore: {product.nutriscore_grade || "N/A"}</Text> 
        <Text>Énergie: {product.nutriments?.["energy-kcal"]?.toFixed(0) ?? 'N/A'} kcal</Text>
        <Text>Nom: {product.product_name_fr || product.product_name_en || "Nom inconnu"}</Text>
        <Text>Protéines: {product.nutriments?.["proteins"]?.toFixed(0) ?? 'N/A'} g</Text>
        <Text>Glucides: {product.nutriments?.["carbohydrates"]?.toFixed(0) ?? 'N/A'} g</Text>
        <Text>Lipides: {product.nutriments?.["fat"]?.toFixed(0) ?? 'N/A'} g</Text>
        {/* Affichez d'autres détails du produit selon vos besoins */}
      </View>
    );
  } 
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  }, 

}); 