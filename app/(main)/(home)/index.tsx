import { View, Text, StyleSheet, Pressable  } from "react-native";
import {useState} from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect } from "react";
import { Link } from "expo-router";
import FontAwesome from '@expo/vector-icons/FontAwesome';


const ListeAliments = () => {
  const [aliments, setAliments] = useState<string[]>([]);

  useEffect(() => {
    const fetchAliments = async () => {
      try {
        const storedAliments = await AsyncStorage.getItem('aliments');
        if (storedAliments) {
          setAliments(JSON.parse(storedAliments));
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des aliments :', error);
      }
    };

    fetchAliments();
  }, []);

    return (
        <View style={styles.container}>
            {aliments.length === 0 ? (
                <>
                    <FontAwesome style={{ marginTop: '60%' }} name="cutlery" size={24} color="grey" />
                    <Text style={styles.description}>Aucun repas enregistré.</Text>
                    <Text style={styles.description2}>Commencez par ajouter un repas</Text>
                </>
            ) : (
                aliments.map((aliment, index) => (
                    <Text key={index} style={styles.aliment}>{aliment}</Text>
                ))
            )}
            
                <Link  href="" asChild>
                    <FontAwesome  name="plus-circle" size={24} color="green" style={{ marginTop: '80%' , marginLeft: '90%' }} />
                </Link>
             
        </View>
        
    );
};

export default ListeAliments;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "center",
        padding: 24,
    },
    aliment: {
        fontSize: 18,
        marginBottom: 10,
    },
    description: {
        fontSize: 14,
        color: 'grey',
        textAlign: 'center',
        marginBottom: 10,
        marginTop: 10,
        fontWeight: '600',
    },
    description2: {
        fontSize: 12,
        color: 'grey',
        textAlign: 'center',
        marginBottom: 5,
        fontWeight: '400',
    },
});






