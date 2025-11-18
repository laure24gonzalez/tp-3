import React, {useState, useEffect} from 'react';
import { View, TextInput, Button, StyleSheet, Alert, ScrollView, Text } from 'react-native';
import { createUser, updateUser } from '../db';

export default function UserFormScreen({route, navigation}){
  const { mode, user } = route.params || {mode:'create'};
  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState(user?.password || '');
  const [role, setRole] = useState(user?.role || 'user');
  const [loading, setLoading] = useState(false);
  const originalPassword = user?.password || null;
  const username = mode === 'create' ? name.toLowerCase().trim() : user?.username || '';

  async function onSave(){
    
    if(!name.trim()){
      Alert.alert('Error', 'El nombre es requerido');
      return;
    }
    if(mode === 'create'){
      if(!password.trim()){
        Alert.alert('Error', 'La contraseña es requerida');
        return;
      }
    } else {
      if(!password.trim() && !originalPassword){
        Alert.alert('Error', 'La contraseña es requerida');
        return;
      }
    }
    if(role !== 'admin' && role !== 'user'){
      Alert.alert('Error', 'El rol debe ser "admin" o "user"');
      return;
    }

    setLoading(true);
    try{
      if(mode === 'create'){
        await createUser({name, username, password, role});
        Alert.alert('Éxito', 'Usuario creado correctamente');
      }else{
        const passToSave = password.trim() ? password : originalPassword;
        await updateUser({id: user.id, name, username, password: passToSave, role});
        Alert.alert('Éxito', 'Usuario actualizado correctamente');
      }
      navigation.goBack();
    }catch(e){
      Alert.alert('Error', e.message || 'Ocurrió un error al guardar el usuario');
    }finally{
      setLoading(false);
    }
  }

  function onCancel(){
    navigation.goBack();
  }

  return (
    <ScrollView style={styles.container}>
      <TextInput 
        placeholder="Nombre" 
        style={styles.input} 
        value={name} 
        onChangeText={setName}
        editable={!loading}
      />
      {mode === 'edit' && (
        <Text style={styles.usernameDisplay}>Username: {username}</Text>
      )}
      <TextInput 
        placeholder="Password" 
        style={styles.input} 
        secureTextEntry 
        value={password} 
        onChangeText={setPassword}
        editable={!loading}
      />
      <TextInput 
        placeholder="Role (admin|user)" 
        style={styles.input} 
        value={role} 
        onChangeText={setRole}
        editable={!loading}
      />
      <View style={styles.buttonContainer}>
        <Button title="Guardar" onPress={onSave} disabled={loading} />
        <Button title="Cancelar" onPress={onCancel} disabled={loading} color="#666" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:{flex:1,padding:12},
  input:{borderWidth:1,borderColor:'#ccc',padding:8,marginBottom:8,borderRadius:4},
  usernameDisplay:{fontSize:14,color:'#666',marginBottom:8,paddingLeft:8},
  buttonContainer:{flexDirection:'row',justifyContent:'space-around',marginTop:16}
});
