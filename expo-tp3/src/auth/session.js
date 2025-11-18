import { logoutUser } from '../db';

export async function logoutAndNavigate(navigation){
  console.warn('[session] logoutAndNavigate start');
  try{
    await logoutUser();
    console.warn('[session] logoutUser removed session');
  }catch(e){
    console.warn('logoutAndNavigate: failed to remove session', e);
  }

  navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  console.warn('[session] navigation reset called');
}
