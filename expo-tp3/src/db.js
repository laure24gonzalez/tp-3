import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';


let isWeb = Platform.OS === 'web';
let db = null;

if (!isWeb) {
  try {

    const SQLite = require('expo-sqlite');
    db = SQLite.openDatabase('tp3.db');
  } catch (err) {
    console.warn('expo-sqlite not available, falling back to AsyncStorage:', err.message);
    isWeb = true; 
  }
}


const WEB_USERS_KEY = 'tp3_users';
const WEB_NEXT_ID_KEY = 'tp3_next_id';
const SESSION_KEY = 'session_user';

async function webInitialize() {
  const raw = await AsyncStorage.getItem(WEB_USERS_KEY);
  if (!raw) {
    const admin = { id: 1, name: 'Administrador', username: 'admin', password: 'admin', role: 'admin' };
    const user = { id: 2, name: 'Usuario', username: 'user', password: 'user', role: 'user' };
    await AsyncStorage.setItem(WEB_USERS_KEY, JSON.stringify([admin, user]));
    await AsyncStorage.setItem(WEB_NEXT_ID_KEY, '3');
    console.warn('[db] webInitialize created seed users: admin,user');
    return;
  }

  try{
    const arr = JSON.parse(raw);
    let changed = false;
    if(!Array.isArray(arr)) throw new Error('Invalid users array');

    const hasAdmin = arr.some(u=>u.username === 'admin');
    const hasUser = arr.some(u=>u.username === 'user');
    if(!hasAdmin){
      const nextId = (arr.reduce((m,u)=> Math.max(m, Number(u.id)||0), 0) || 0) + 1;
      arr.push({ id: nextId, name: 'Administrador', username: 'admin', password: 'admin', role: 'admin' });
      changed = true;
    }
    if(!hasUser){
      const nextId = (arr.reduce((m,u)=> Math.max(m, Number(u.id)||0), 0) || 0) + 1;
      arr.push({ id: nextId, name: 'Usuario', username: 'user', password: 'user', role: 'user' });
      changed = true;
    }

    if(changed){
      await AsyncStorage.setItem(WEB_USERS_KEY, JSON.stringify(arr));
      const maxId = arr.reduce((m,u)=> Math.max(m, Number(u.id)||0), 0);
      await AsyncStorage.setItem(WEB_NEXT_ID_KEY, String(maxId + 1));
      console.warn('[db] webInitialize added missing default users');
    }
  }catch(e){
    console.warn('[db] webInitialize parse error, resetting users store', e.message);
    const admin = { id: 1, name: 'Administrador', username: 'admin', password: 'admin', role: 'admin' };
    const user = { id: 2, name: 'Usuario', username: 'user', password: 'user', role: 'user' };
    await AsyncStorage.setItem(WEB_USERS_KEY, JSON.stringify([admin, user]));
    await AsyncStorage.setItem(WEB_NEXT_ID_KEY, '3');
  }
}

async function webGetUsersArray() {
  try{
    const raw = await AsyncStorage.getItem(WEB_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  }catch(e){
    console.warn('[db] webGetUsersArray JSON parse error, reinitializing storage', e.message);
    await webInitialize();
    const raw2 = await AsyncStorage.getItem(WEB_USERS_KEY);
    return raw2 ? JSON.parse(raw2) : [];
  }
}

async function webSaveUsersArray(arr) {
  try{
    await AsyncStorage.setItem(WEB_USERS_KEY, JSON.stringify(arr));
  }catch(e){
    console.warn('[db] webSaveUsersArray error:', e.message);
    throw e;
  }
}

export async function initializeDB(){
  if (isWeb || !db) {
    await webInitialize();
    return;
  }

  return new Promise((resolve, reject)=>{
    try {
      db.transaction(tx=>{

          
          tx.executeSql(
            `CREATE TABLE IF NOT EXISTS users (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              name TEXT,
              username TEXT UNIQUE,
              password TEXT,
              role TEXT
            );`
          );

          
          tx.executeSql(
            `SELECT * FROM users WHERE username = ?`, ['admin'], (_, {rows})=>{
              const arr = rows._array || [];
              if(arr.length === 0){
                tx.executeSql(`INSERT INTO users (name, username, password, role) VALUES (?,?,?,?)`, ['Administrador','admin','admin','admin']);
              }
            }
          );
          
          tx.executeSql(
            `SELECT * FROM users WHERE username = ?`, ['user'], (_, {rows})=>{
              const arr = rows._array || [];
              if(arr.length === 0){
                tx.executeSql(`INSERT INTO users (name, username, password, role) VALUES (?,?,?,?)`, ['Usuario','user','user','user']);
              }
            }
          );

      }, (err)=>{ console.log('DB init err', err); reject(err); }, ()=>{ resolve(); });
    } catch (err) {
      console.warn('DB transaction error, falling back to AsyncStorage:', err.message);
      webInitialize().then(resolve).catch(reject);
    }
  });
}

 
export async function debugGetAllUsers(){
  if (isWeb || !db) return await webGetUsersArray();
  return new Promise((resolve, reject)=>{
    try{
      db.transaction(tx=>{
        tx.executeSql(`SELECT * FROM users`, [], (_, {rows})=>{
          resolve(rows._array || []);
        });
      }, (err)=> reject(err));
    }catch(e){
      webGetUsersArray().then(resolve).catch(reject);
    }
  });
}

export async function loginUser(username, password){
  if (isWeb || !db) {
    const users = await webGetUsersArray();
    console.warn('[db] loginUser (web) attempt:', username);
    console.warn('[db] loginUser (web) users count:', users.length, 'usernames:', users.map(u=>u.username).join(','));
    const byName = users.find(x=> x.username === username) || null;
    if(byName){
      console.warn('[db] loginUser (web) found user, stored password:', byName.password);
    } else {
      console.warn('[db] loginUser (web) user not found by username');
    }
    const u = users.find(x=> x.username === username && x.password === password) || null;
    console.warn('[db] loginUser (web) matched:', !!u);
    if (u) await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(u));
    return u;
  }

  return new Promise(async (resolve, reject)=>{
    try {
      db.transaction(tx=>{
        tx.executeSql(`SELECT * FROM users WHERE username = ? AND password = ?`, [username, password], (_, {rows})=>{
          const arr = rows._array || [];
          if (arr.length > 0) {
            const u = arr[0];
            console.warn('[db] loginUser (native) matched:', u.username);
            AsyncStorage.setItem(SESSION_KEY, JSON.stringify(u));
            resolve(u);
          } else resolve(null);
        });
      }, (err)=> reject(err));
    } catch (err) {
      console.warn('Login error, using fallback:', err.message);
      const users = await webGetUsersArray();
      const u = users.find(x=> x.username === username && x.password === password) || null;
      if (u) await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(u));
      resolve(u);
    }
  });
}

export function logoutUser(){
  return AsyncStorage.removeItem(SESSION_KEY);
}

export async function getSessionUser(){
  const s = await AsyncStorage.getItem(SESSION_KEY);
  return s? JSON.parse(s) : null;
}

export async function getUsers(){
  if (isWeb || !db) {
    const users = await webGetUsersArray();

    return users.map(({password, ...rest})=>rest);
  }

  return new Promise((resolve, reject)=>{
    try {
      db.transaction(tx=>{
        tx.executeSql(`SELECT id, name, username, role FROM users`, [], (_, {rows})=>{
          resolve(rows._array);
        });
      }, (err)=>reject(err));
    } catch (err) {
      console.warn('getUsers error, using fallback:', err.message);
      webGetUsersArray().then(users=> resolve(users.map(({password, ...rest})=>rest))).catch(reject);
    }
  });
}

export async function getUserById(id){
  if (isWeb || !db) {
    const users = await webGetUsersArray();
    return users.find(u=> Number(u.id) === Number(id)) || null;
  }

  return new Promise((resolve, reject)=>{
    try {
      db.transaction(tx=>{
        tx.executeSql(`SELECT * FROM users WHERE id = ?`, [id], (_, {rows})=>{
          const arr = rows._array || [];
          resolve(arr.length ? arr[0] : null);
        });
      }, (err)=>reject(err));
    } catch (err) {
      console.warn('getUserById error, using fallback:', err.message);
      webGetUsersArray().then(users=> resolve(users.find(u=> Number(u.id) === Number(id)) || null)).catch(reject);
    }
  });
}

export async function createUser({name, username, password, role='user'}){
  if (isWeb || !db) {
    const users = await webGetUsersArray();
    if (users.find(u=>u.username === username)) throw new Error('Username already exists');
    const next = parseInt((await AsyncStorage.getItem(WEB_NEXT_ID_KEY)) || '1', 10);
    const newUser = { id: next, name, username, password, role };
    users.push(newUser);
    await webSaveUsersArray(users);
    await AsyncStorage.setItem(WEB_NEXT_ID_KEY, String(next + 1));
    console.warn('[db] createUser (web) saved:', newUser.username, 'id', newUser.id);
    return newUser.id;
  }

  return new Promise((resolve, reject)=>{
    try {
      db.transaction(tx=>{
        tx.executeSql(`INSERT INTO users (name, username, password, role) VALUES (?,?,?,?)`, [name, username, password, role], (_, res)=>{
          console.warn('[db] createUser (native) insertedId:', res.insertId, 'username', username);
          resolve(res.insertId);
        }, (_, err)=>{ reject(err); return false; });
      }, (err)=>reject(err));
    } catch (err) {
      console.warn('createUser error, using fallback:', err.message);
      createUser({name, username, password, role}).then(resolve).catch(reject);
    }
  });
}

export async function updateUser({id, name, username, password, role}){
  if (isWeb || !db) {
    const users = await webGetUsersArray();
    const idx = users.findIndex(u=> Number(u.id) === Number(id));
    if (idx === -1) throw new Error('User not found');

  const other = users.find(u=>u.username === username && Number(u.id) !== Number(id));
    if (other) throw new Error('Username already exists');
    users[idx] = { id, name, username, password, role };
    await webSaveUsersArray(users);
    return 1;
  }

  return new Promise((resolve, reject)=>{
    try {
      db.transaction(tx=>{
        tx.executeSql(`UPDATE users SET name=?, username=?, password=?, role=? WHERE id=?`, [name, username, password, role, id], (_, res)=>{
          resolve(res.rowsAffected);
        }, (_, err)=>{ reject(err); return false; });
      }, (err)=>reject(err));
    } catch (err) {
      console.warn('updateUser error, using fallback:', err.message);
      updateUser({id, name, username, password, role}).then(resolve).catch(reject);
    }
  });
}

export async function deleteUser(id){
  if (isWeb || !db) {
    const users = await webGetUsersArray();
    const lenBefore = users.length;
    const filtered = users.filter(u=> Number(u.id) !== Number(id));
    await webSaveUsersArray(filtered);
    return lenBefore - filtered.length;
  }

  return new Promise((resolve, reject)=>{
    try {
      db.transaction(tx=>{
        tx.executeSql(`DELETE FROM users WHERE id = ?`, [id], (_, res)=>{
          resolve(res.rowsAffected);
        });
      }, (err)=>reject(err));
    } catch (err) {
      console.warn('deleteUser error, using fallback:', err.message);
      deleteUser(id).then(resolve).catch(reject);
    }
  });
}


export async function exportUsers(){
  if (isWeb || !db) {
    return await webGetUsersArray();
  }

  return new Promise((resolve, reject)=>{
    try{
      db.transaction(tx=>{
        tx.executeSql(`SELECT * FROM users`, [], (_, {rows})=>{
          resolve(rows._array);
        });
      }, (err)=>reject(err));
    }catch(err){
      console.warn('exportUsers error, using fallback:', err.message);
      webGetUsersArray().then(u=> resolve(u)).catch(e=> reject(e));
    }
  });
}


export async function importUsers(users){
  if (!Array.isArray(users)) throw new Error('Invalid users array');
  if (isWeb || !db) {

    const normalized = users.map(u=>({
      id: Number(u.id) || 0,
      name: u.name || '',
      username: u.username || '',
      password: u.password || '',
      role: u.role || 'user'
    }));
    await webSaveUsersArray(normalized);
    const maxId = normalized.reduce((m,u)=> Math.max(m, u.id||0), 0);
    await AsyncStorage.setItem(WEB_NEXT_ID_KEY, String(maxId + 1));
    return true;
  }

  return new Promise((resolve, reject)=>{
    try{
      db.transaction(tx=>{
        tx.executeSql(`DELETE FROM users`, [], ()=>{}, ()=>{});
        for(const u of users){
          tx.executeSql(`INSERT INTO users (id, name, username, password, role) VALUES (?,?,?,?,?)`, [u.id, u.name, u.username, u.password, u.role]);
        }
      }, (err)=>{ console.warn('importUsers tx error', err); reject(err); }, ()=> resolve(true));
    }catch(err){
      console.warn('importUsers error, using fallback:', err.message);
      const normalized = users.map(u=>({
        id: Number(u.id) || 0,
        name: u.name || '',
        username: u.username || '',
        password: u.password || '',
        role: u.role || 'user'
      }));
      webSaveUsersArray(normalized)
        .then(()=>{
          const maxId = normalized.reduce((m,u)=> Math.max(m, u.id||0), 0);
          return AsyncStorage.setItem(WEB_NEXT_ID_KEY, String(maxId + 1));
        })
        .then(()=> resolve(true))
        .catch(e=> reject(e));
    }
  });
}
