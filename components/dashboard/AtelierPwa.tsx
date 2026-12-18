"use client";
import { useEffect } from "react";
export function AtelierPwa() {
 useEffect(()=>{
  if('serviceWorker' in navigator) navigator.serviceWorker.register('/dashboard/sw.js',{scope:'/dashboard/',updateViaCache:'none'}).catch(()=>{});
  const hide=()=>{document.documentElement.dataset.atelierOffline='true';};
  const online=()=>location.reload();
  const restore=(e:PageTransitionEvent)=>{if(e.persisted){hide();location.reload();}};
  if(!navigator.onLine)hide();
  window.addEventListener('offline',hide);window.addEventListener('online',online);window.addEventListener('pagehide',hide);window.addEventListener('pageshow',restore);
  const channel=typeof BroadcastChannel!=='undefined'?new BroadcastChannel('benzart-atelier-session'):null;
  if(channel)channel.onmessage=e=>{if(e.data==='logout'){hide();location.replace('/dashboard/connexion/');}};
  return ()=>{window.removeEventListener('offline',hide);window.removeEventListener('online',online);window.removeEventListener('pagehide',hide);window.removeEventListener('pageshow',restore);channel?.close();};
 },[]);
 return <div className="atelierOffline" role="status"><h1>Benzart Atelier · hors ligne</h1><p>Une connexion est nécessaire pour accéder à l’atelier.</p><a href="/dashboard/">Réessayer</a></div>;
}
