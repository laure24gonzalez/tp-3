import React, {useEffect, useState} from 'react';
import { View, Text, FlatList, Image, StyleSheet, ActivityIndicator, Button, Alert } from 'react-native';
import axios from 'axios';
import { logoutUser } from '../db';
import { logoutAndNavigate } from '../auth/session';
import { TMDB_API_KEY, TMDB_IMAGE_BASE } from '../utils/constants';

export default function MoviesScreen({navigation}){
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('popular');

  useEffect(()=>{
    async function load(){
      try{
        const endpoint = mode === 'popular'
          ? `https://api.themoviedb.org/3/movie/popular?api_key=${TMDB_API_KEY}&language=es-ES&page=1`
          : `https://api.themoviedb.org/3/trending/movie/week?api_key=${TMDB_API_KEY}`;
        const res = await axios.get(endpoint);
        setMovies(res.data.results || []);
      }catch(e){ 
        console.log('tmdb err', e);
        Alert.alert('Error', 'No se pudieron cargar las películas. Verifica tu API key de TMDB.');
      }
      setLoading(false);
    }
    load();
  },[mode]);

  

  function onLogout(){
    console.warn('[Movies] onLogout pressed');
    console.warn('[Movies] calling logoutAndNavigate directly');
    try{
      logoutAndNavigate(navigation);
    }catch(e){
      console.warn('[Movies] logout error', e);
    }
  }

  if(loading) return <View style={{flex:1,alignItems:'center',justifyContent:'center'}}><ActivityIndicator size="large" /></View>;

  return (
    <View style={{flex:1}}>
      <View style={{padding:12,borderBottomWidth:1,borderColor:'#eee', flexDirection:'row', justifyContent:'space-between', alignItems:'center'}}>
        <View style={{flexDirection:'row'}}>
          <Button title="Popular" onPress={()=>setMode('popular')} color={mode==='popular' ? '#0066cc' : undefined} />
          <View style={{width:8}} />
          <Button title="Trending" onPress={()=>setMode('trending')} color={mode==='trending' ? '#0066cc' : undefined} />
        </View>
        <Button title="Logout" onPress={onLogout} color="#c00" />
      </View>
      <FlatList
        data={movies}
        keyExtractor={i=>String(i.id)}
        renderItem={({item})=> (
          <View style={styles.row}>
            {item.poster_path ? <Image source={{uri:`${TMDB_IMAGE_BASE}${item.poster_path}`}} style={styles.poster} /> : null}
            <View style={{flex:1}}>
              <Text style={styles.title}>{item.title}</Text>
              <Text>{item.release_date}</Text>
              <Text numberOfLines={3}>{item.overview}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row:{flexDirection:'row',padding:12,borderBottomWidth:1,borderColor:'#eee'},
  poster:{width:80,height:120,marginRight:12},
  title:{fontSize:16,fontWeight:'bold'}
});
