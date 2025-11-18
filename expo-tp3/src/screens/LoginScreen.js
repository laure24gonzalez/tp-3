import React, {useState} from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { loginUser, getSessionUser } from '../db';

export default function LoginScreen({navigation}){
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function onLogin(){
    if(!username.trim()){
      Alert.alert('Error', 'Por favor ingresa un username');
      return;
    }
    if(!password.trim()){
      Alert.alert('Error', 'Por favor ingresa una contraseña');
      return;
    }

    setLoading(true);
    try{
      const u = await loginUser(username, password);
      if(!u){
        Alert.alert('Error', 'Credenciales inválidas. Intenta de nuevo.');
        return;
      }
      if(u.role === 'admin') {
        navigation.replace('AdminUsers');
      } else {
        navigation.replace('Movies');
      }
    }catch(e){
      Alert.alert('Error', 'Ocurrió un error al iniciar sesión');
      console.error('Login error:', e);
    }finally{
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>TP3 - Login</Text>
      <Text style={styles.subtitle}>Ingresa tus credenciales</Text>
      
      <TextInput 
        placeholder="username" 
        style={styles.input} 
        value={username} 
        onChangeText={setUsername}
        editable={!loading}
        placeholderTextColor="#999"
      />
      <TextInput 
        placeholder="password" 
        secureTextEntry 
        style={styles.input} 
        value={password} 
        onChangeText={setPassword}
        editable={!loading}
        placeholderTextColor="#999"
      />
      
      {loading ? (
        <ActivityIndicator size="large" color="#0066cc" />
      ) : (
        <Button title="Ingresar" onPress={onLogin} />
      )}
      
      <Text style={styles.hint}>Demo: admin:admin  user:user</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container:{flex:1,justifyContent:'center',padding:16,backgroundColor:'#f5f5f5'},
  title:{fontSize:28,fontWeight:'bold',textAlign:'center',marginBottom:8,color:'#333'},
  subtitle:{fontSize:14,textAlign:'center',marginBottom:24,color:'#666'},
  input:{borderWidth:1,borderColor:'#ddd',padding:12,marginBottom:12,borderRadius:4,backgroundColor:'#fff'},
  hint:{fontSize:12,textAlign:'center',marginTop:24,color:'#999'}
});
