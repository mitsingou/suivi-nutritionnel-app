
import { View, Text, StyleSheet, Button, Pressable, TouchableOpacity } from 'react-native'
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useAuth, useUser } from '@clerk/clerk-expo';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';



const Profile = () => {
  const { signOut } = useAuth();
  const { user } = useUser();

  return (
    <View style={styles.container}>
      <View style={{ display: 'flex', flexDirection: 'column', alignItems: 'center',borderColor: 'grey' , borderWidth: 0.5 , borderRadius: 5 , backgroundColor: "#fff" , padding: 20, width: '90%',marginTop: 10 }}>
        <MaterialCommunityIcons name="account" size={50} style={{ marginTop: 20 }} color="green" />
        <Text style={{ fontSize: 15, marginTop: 10 }}>{ user?.primaryEmailAddress?.emailAddress }</Text>
      </View>
      <View style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
        
        <TouchableOpacity style={styles.buttonStyle} onPressIn={() => signOut()}>
            <MaterialIcons name="logout" size={24} color="red" />
            <Text style={{ color: 'rgb(215, 10, 10)' }}>Se déconnecter</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

export default Profile;
    
const styles = StyleSheet.create({
  container: {
    flex: 1,    
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'column',
  },
  buttonStyle: {
    marginTop: 20,
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 5,
    borderColor: 'red',
    borderWidth: 0.5,
    width: '90%',
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',

  }
})
