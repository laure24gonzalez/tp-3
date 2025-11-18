import React, {useEffect, useState} from 'react';
import { View, Text, FlatList, Button, Alert, StyleSheet } from 'react-native';
import { getUsers, deleteUser, getSessionUser, debugGetAllUsers, exportUsers } from '../db';
import { logoutAndNavigate } from '../auth/session';
import UserItem from '../components/UserItem';

export default function AdminUsersScreen({navigation}){
  const [users, setUsers] = useState([]);
  const [session, setSession] = useState(null);

  useEffect(()=>{
    const unsub = navigation.addListener('focus', async ()=>{ 
      await load();
      const s = await getSessionUser(); 
      setSession(s);
    });
    load();
    (async()=>{ const s = await getSessionUser(); setSession(s); })();
    return unsub;
  },[]);

  async function load(){
    const list = await getUsers();
    setUsers(list);
  }

  async function onDelete(u){
    if(session && session.id === u.id){
      Alert.alert('No puedes eliminarte a ti mismo');
      return;
    }
    Alert.alert('Confirmar', `¿Eliminar ${u.username}?`, [
      {text:'Cancelar'},
      {text:'Eliminar', onPress: async()=>{ 
        try{
          await deleteUser(u.id);
          await load();
          Alert.alert('Éxito', 'Usuario eliminado correctamente');
        }catch(e){
          Alert.alert('Error', e.message || 'No se pudo eliminar el usuario');
        }
      }}
    ]);
  }

  return (
    <View style={{flex:1}}>
      <View style={{flexDirection:'row',justifyContent:'space-between',padding:8}}>
        <Button title="Nuevo usuario" onPress={()=>navigation.navigate('UserForm',{mode:'create'})} />
        <View style={{flexDirection:'row',gap:8}}>
          <Button title="Mostrar usuarios" onPress={async()=>{
            try{
              const all = await debugGetAllUsers();
              console.log('[Admin] debug users:', all);
              Alert.alert('Usuarios', all.map(u=>`${u.id}: ${u.username} (${u.role})`).join('\n'));
            }catch(e){
              console.warn('debugGetAllUsers error', e);
              Alert.alert('Error', 'No se pudieron obtener usuarios. Ver consola.');
            }
          }} />
          <Button title="Exportar JSON" onPress={async()=>{
            try{
              const all = await exportUsers();
              const j = JSON.stringify(all, null, 2);
              console.log('[Admin] export users JSON:\n', j);
              Alert.alert('Exportado', `Usuarios exportados al log (${all.length})`);
            }catch(e){
              console.warn('exportUsers error', e);
              Alert.alert('Error', 'No se pudo exportar.');
            }
          }} />
          <Button title="Logout" onPress={async()=>{ await logoutAndNavigate(navigation); }} />
        </View>
      </View>
      <FlatList data={users} keyExtractor={i=>String(i.id)} renderItem={({item})=> (
        <UserItem user={item} onEdit={async ()=>{
          try{
            const { getUserById } = require('../db');
            const full = await getUserById(item.id);
            navigation.navigate('UserForm',{mode:'edit', user: full || item});
          }catch(e){
            console.warn('Could not load full user:', e);
            navigation.navigate('UserForm',{mode:'edit', user: item});
          }
        }} onDelete={()=>onDelete(item)} />
      )} />
    </View>
  );
}

