import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

export default function UserItem({user, onEdit, onDelete}){
  const handleDelete = () => {
    console.warn('[UserItem] Delete button pressed for user:', user.username);
    if(typeof onDelete === 'function'){
      onDelete();
    }else{
      console.warn('[UserItem] onDelete is not a function:', typeof onDelete);
    }
  };
  
  return (
    <View style={styles.row}>
      <View style={{flex:1}}>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.role}>{user.role}</Text>
      </View>
      <Button title="Editar" onPress={onEdit} />
      <Button title="Eliminar" color="#c00" onPress={handleDelete} />
    </View>
  );
}

const styles = StyleSheet.create({
  row:{flexDirection:'row',padding:12,alignItems:'center',borderBottomWidth:1,borderColor:'#eee'},
  name:{fontSize:16,fontWeight:'bold'},
  role:{color:'#666'}
});
