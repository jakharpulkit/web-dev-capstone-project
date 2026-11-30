import React,{createContext,useContext,useEffect,useState} from 'react';
import {api,setToken} from './api';
const AuthContext=createContext(null);
export function AuthProvider({children}){
 const [user,setUser]=useState(null);const [loading,setLoading]=useState(true);
 useEffect(()=>{api('/auth/refresh',{method:'POST'}).then(d=>{setToken(d.accessToken);setUser(d.user);}).catch(()=>{}).finally(()=>setLoading(false));},[]);
 async function login(email,password){const d=await api('/auth/login',{method:'POST',body:JSON.stringify({email,password})});setToken(d.accessToken);setUser(d.user);}
 async function register(name,email,password){await api('/auth/register',{method:'POST',body:JSON.stringify({name,email,password})});await login(email,password);}
 async function logout(){try{await api('/auth/logout',{method:'POST'});}finally{setToken(null);setUser(null);}}
 return <AuthContext.Provider value={{user,loading,login,register,logout}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
