# TP3 - Aplicación Móvil (Expo React Native)

Este proyecto es una implementación de ejemplo para el Trabajo Práctico 3.

Características:
- Autenticación local con SQLite (expo-sqlite)
- Roles: admin (gestión de usuarios) y user (visualiza películas desde The Movie DB)
- CRUD de usuarios por el admin
- Persistencia de sesión (AsyncStorage)

Requisitos
- Node.js (>=16), npm
- Expo CLI (opcional: instalar con `npm install -g expo-cli`)
- Una API key de The Movie DB (TMDB). Guardarla en `.env` como TMDB_API_KEY

Instalación

Abrir PowerShell en la carpeta del proyecto y ejecutar:

```powershell
cd "c:/Users/laure/OneDrive/Desktop/TP-3/expo-tp3"
npm install
```

Instalar dependencias nativas si hace falta (expo generará instrucciones al iniciar):

Ejecutar app

```powershell
npm run start
# o
expo start
```

Credenciales iniciales
- admin / admin (rol: admin)

Notas
- Reemplazar `TMDB_API_KEY` en `.env` o directamente en `src/screens/MoviesScreen.js` para probar la API.
- Este scaffold es un punto de partida; puede mejorar la validación y el estilo.
