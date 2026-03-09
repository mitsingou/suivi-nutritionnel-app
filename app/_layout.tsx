import { ClerkProvider } from '@clerk/clerk-expo'
import {  Slot } from 'expo-router'
import { tokenCache } from '@clerk/clerk-expo/token-cache'
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {

  return (
    <SafeAreaProvider>
      <ClerkProvider tokenCache={tokenCache}>       
        <Slot />
      </ClerkProvider>
      </SafeAreaProvider>
  )
}

      
          



