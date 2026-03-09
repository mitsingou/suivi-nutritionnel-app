import { Redirect, Tabs } from 'expo-router'
import { useAuth } from '@clerk/clerk-expo'
import FontAwesome from '@expo/vector-icons/FontAwesome';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from "react-native-safe-area-context";


export default function AuthRoutesLayout() {
  const { isSignedIn } = useAuth()

  if (!isSignedIn) {
    return <Redirect href={'/login'} />
  }

  return (
    <SafeAreaProvider>
      <Tabs>
        <Tabs.Screen
          name="(home)"
          options={{
          title: 'Mes repas',
          headerTitleStyle: { fontSize: 15 ,marginLeft: '50%' },
          tabBarIcon: () => <FontAwesome name="cutlery" size={15} color="grey" />
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: 'Ajouter',
          headerTitleStyle: { fontSize: 15 ,marginLeft: '50%' },
          tabBarIcon: () => <FontAwesome name="plus-circle" size={15} color="grey" />
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          headerTitleStyle: { fontSize: 15, marginLeft: '60%' },
          tabBarIcon: () => <MaterialCommunityIcons name="account" size={15} color="grey" />
        }}
      />
      
    </Tabs>
    </SafeAreaProvider>
  )
}

     