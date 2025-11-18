import React, {useEffect, useState} from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { initializeDB, getSessionUser } from './src/db';
import LoginScreen from './src/screens/LoginScreen';
import AdminUsersScreen from './src/screens/AdminUsersScreen';
import UserFormScreen from './src/screens/UserFormScreen';
import MoviesScreen from './src/screens/MoviesScreen';
import { ActivityIndicator, View, Text } from 'react-native';

const Stack = createNativeStackNavigator();

export default function App(){
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [error, setError] = useState(null);

  useEffect(()=>{
    async function init(){
      try {
        await initializeDB();
        const u = await getSessionUser();
        setSession(u);
      } catch (err) {
        console.error('Initialization error:', err);
        setError(err.message || 'Error inicializando la app');
      } finally {
        setLoading(false);
      }
    }
    init();
  },[]);

  if(loading) return (
    <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#f5f5f5'}}>
      <ActivityIndicator size="large" color="#0066cc" />
      <Text style={{marginTop:12,color:'#666'}}>Inicializando...</Text>
    </View>
  );

  if(error) return (
    <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#f5f5f5',padding:16}}>
      <Text style={{fontSize:18,fontWeight:'bold',color:'#c00',marginBottom:8}}>Error</Text>
      <Text style={{textAlign:'center',color:'#666'}}>{error}</Text>
      <Text style={{marginTop:16,fontSize:12,color:'#999',textAlign:'center'}}>Por favor, reinicia la app.</Text>
    </View>
  );

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={session? (session.role==='admin'? 'AdminUsers' : 'Movies') : 'Login'}>
        <Stack.Screen name="Login" component={LoginScreen} options={{headerShown:false}} />
        <Stack.Screen name="AdminUsers" component={AdminUsersScreen} options={{title:'Gestión de Usuarios'}} />
        <Stack.Screen name="UserForm" component={UserFormScreen} options={{title:'Usuario'}} />
        <Stack.Screen name="Movies" component={MoviesScreen} options={{title:'Películas'}} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
