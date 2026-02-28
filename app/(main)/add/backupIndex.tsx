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
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import FontAwesome from '@expo/vector-icons/FontAwesome';

interface Product {
  code: string;
  product_name?: string;
  product_name_fr?: string;
  product_name_en?: string;
  brands?: string;
  nutriments?: {
    "energy-kcal"?: number;
  };
  image_url?: string;
  nutriscore_grade?: string;
}

interface RepasData {
  products: Product[];
}

export default function Search() {
  const [repas, setRepas] = useState<RepasData | null>(null);
  const [valeur, setValeur] = useState("");
  const [debouncedValeur, setDebouncedValeur] = useState("");
  const [loading, setLoading] = useState(false);

  const truncateName = (name: string, maxLength: number = 25): string => {
    return name.length > maxLength ? name.substring(0, maxLength) + "..." : name;
  };

  const router = useRouter();

  const goToScanner = () => {
    router.push('/add/camera');  // Navigue vers app/camera.tsx
  };


  // Custom hook debounce simple
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValeur(valeur);
    }, 500); // 500ms pour debounce

    return () => clearTimeout(timer);
  }, [valeur]);

  // Fetch avec debounce, User-Agent et limite respectée (appels rares)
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
          'User-Agent': 'suivi-nutritionnel/1.0 (ReactNative; cpmitsingou@glail.com)', // Identifie ton app + contact
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      setRepas(data);
      const productName = data.products?.[0]?.product_name_fr || data.products?.[0]?.product_name_en || data.products?.[0]?.product_name || "Nom inconnu";
      console.log('Résultats:', truncateName(productName));
    } catch (error) {
      console.error("Erreur fetch:", error);
      setRepas(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Appel fetch sur debouncedValeur (limite les appels API)
  useEffect(() => {
    fetchRepas(debouncedValeur);
  }, [debouncedValeur, fetchRepas]);

  // Supprime le useEffect vide initial

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Type de repas</Text>
      <View style={styles.typeRepas}>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => {
            alert("Petit Déjeuner");
          }}
        >
          <Text style={styles.buttonText}>Petit Déjeuner</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => {
            alert("Déjeuner");
          }}
        >
          <Text style={styles.buttonText}>Déjeuner</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => {
            alert("Dîner");
          }}
        >
          <Text style={styles.buttonText}>Dîner</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => {
            alert("Snack");
          }}
        >
          <Text style={styles.buttonText}>Snack</Text>
        </Pressable>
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
      {/* Affichage résultats (exemple simple) */}
      {loading && <Text>Recherche en cours...</Text>}
      {repas && repas.products && repas.products.length > 0 && (
        <FlatList
          data={repas.products}
          keyExtractor={(item) => item.code}
          renderItem={({ item }) => (
            <View style={{ display: "flex", flexDirection: "row",flexWrap: "wrap", gap: 5 , padding: 5 ,alignItems: "center" ,  borderColor: 'grey' , borderWidth: 0.5 , borderRadius: 5 , backgroundColor: "#fff" , marginTop: 5}}>
              <Image source={{ uri: item.image_url }} style={{ width: 35, height: 35 }} />
                  <View>
                      <Text style={{ fontSize: 12,fontWeight: "bold"}}> {truncateName(item.product_name_fr  || "Nom inconnu")}</Text>
                      <Text style={{ fontSize: 8, color: 'grey' }}>{item.brands} - {item.nutriments?.["energy-kcal"]?.toFixed(2) ?? 'N/A'} kcal</Text>
                    </View>
                   <TouchableOpacity style={{ marginLeft: "auto" }} onPress={() => alert(`Ajouter ${item.product_name_fr || item.product_name_en || item.product_name || "ce produit"}`)}>
                        <FontAwesome  name="plus-circle" size={24}  color="green"   />
                    </TouchableOpacity>
                </View>
              )}
            />
          )}
        </View>
      );
    }


// styles inchangés...
const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#e9e9e9" },
  titre: { fontSize: 16, fontWeight: "bold", marginBottom: 20 },
  typeRepas: {
    marginBottom: 20,
    display: "flex",
    flexDirection: "row",
    gap: 10,
    justifyContent: "space-between",
    flexWrap: "wrap",
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: "#007AFF",
    borderRadius: 8,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 8,
    fontWeight: "600",
  },
  SearchFood: {
    display: "flex",
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "space-between",
  },
});
