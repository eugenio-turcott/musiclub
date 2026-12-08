import {authenticatedFetch} from '../services/authenticatedFetch';
// src/hooks/useNotifications.js
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { supabase, supabaseService } from '../services/supabaseClient';
import {createRequestCache} from '../services/requestCache.mjs';
import {dateDeliveredNotifications} from '../services/notificationTimestamps.mjs';
const snapshots=createRequestCache({ttl:120000,maxEntries:8});

export function useNotifications(user) {
  const [rawNotifications, setRawNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Clave única en localStorage por usuario para persistir leídos y eliminados
  const userKey = useMemo(() => {
    if (!user) return 'guest';
    return (user.email || user.id || user.name || 'guest').toLowerCase().trim();
  }, [user]);

  const [notificationOwner,setNotificationOwner]=useState(userKey);
  const account=useRef(userKey);
  account.current=userKey;
  const readStorageKey = `musiclub_notifs_read_${userKey}`;
  const deletedStorageKey = `musiclub_notifs_deleted_${userKey}`;

  // IDs de notificaciones leídas (se hidratan desde localStorage en el useEffect)
  const [readIds, setReadIds] = useState([]);

  // IDs de notificaciones eliminadas (se hidratan desde localStorage en el useEffect)
  const [deletedIds, setDeletedIds] = useState([]);

  // Actualizar listas de localStorage cuando cambia el usuario
  useEffect(() => {
    try {
      const savedRead = localStorage.getItem(readStorageKey);
      setReadIds(savedRead ? JSON.parse(savedRead) : []);
    } catch {
      setReadIds([]);
    }

    try {
      const savedDeleted = localStorage.getItem(deletedStorageKey);
      setDeletedIds(savedDeleted ? JSON.parse(savedDeleted) : []);
    } catch {
      setDeletedIds([]);
    }
  }, [userKey, readStorageKey, deletedStorageKey]);

  // Guardar en localStorage
  const saveReadIds = useCallback(
    (newReadIds) => {
      setReadIds(newReadIds);
      try {
        localStorage.setItem(readStorageKey, JSON.stringify(newReadIds));
      } catch (err) {
        console.warn('Error saving read notifications:', err);
      }
    },
    [readStorageKey]
  );

  const saveDeletedIds = useCallback(
    (newDeletedIds) => {
      setDeletedIds(newDeletedIds);
      try {
        localStorage.setItem(deletedStorageKey, JSON.stringify(newDeletedIds));
      } catch (err) {
        console.warn('Error saving deleted notifications:', err);
      }
    },
    [deletedStorageKey]
  );

  // Función principal para cargar y unificar todas las notificaciones
  const fetchNotifications = useCallback(async (force=false) => {
    if(force===true)snapshots.invalidate(userKey);
    try {
      const notifs=await snapshots.read(userKey,async()=>{
        let notifs=[];
      // 1. ÁLBUM GANADOR DEL CLUB (Notificación Global / para todos)
      try {
        const winner = await supabaseService.getCurrentWinner();
        if (winner && winner.id) {
          notifs.push({
            id: `winner_${winner.pool_entry_id || winner.id}`,
            type: 'winner',
            category: 'Álbum Ganador',
            title: `🏆 ¡Nuevo Ganador de la Semana!`,
            description: `"${winner.album_name}" de ${winner.artist_name} ha sido elegido como el álbum ganador activo en el club.`,
            icon: '🏆',
            image: winner.image_url || null,
            badgeColor: 'from-amber-400 to-yellow-600',
            link: '/',
            itemData: winner,
          });
        }
      } catch (wErr) {
        console.warn('Error fetching winner notification:', wErr);
      }

      // 2. Si el usuario está autenticado, cargar Buzón de Canciones y Reseñas a sus Álbumes
      if (user && (user.email || user.id || user.name)) {
        const uEmail = (user.email || '').toLowerCase().trim();
        const uName = (user.name || '').toLowerCase().trim();
        if(user.id){
          const [rymResult,continuationResult]=await Promise.allSettled([
            authenticatedFetch('/api/imports/rym/pending',{headers:{'X-Musiclub-Account':user.id}}),
            authenticatedFetch('/api/reviews/continuations'),
          ]);
          const rymAlbums=new Set();
          if(rymResult.status==='fulfilled'&&rymResult.value.ok){try{
            const data=await rymResult.value.json();
            for(const item of data.pending||[]){rymAlbums.add(item.albumId);notifs.push({id:item.id,type:'continuation',category:'Completa tu reseña',title:item.title,
              description:item.singleTrack?`Tu nota de RYM, ${item.rating}/10, está lista para la única canción. Revisa y confirma tu reseña.`:`Tu Calificación General de RYM es ${item.rating}/10. Completa las canciones y los demás criterios.`,
              icon:'🎶',image:item.image,badgeColor:'from-pink-500 to-purple-500',link:item.link});}
            if(data.unlinked>0)notifs.push({id:`continue-review:rym-unlinked:${user.id}`,type:'continuation',category:'Pendientes de RYM',title:'Vincula tus valoraciones importadas',description:`${data.unlinked} valoraciones todavía no tienen release asignado. Elige sus coincidencias para completar las reseñas.`,icon:'🎶',image:'/musiclub_logo_3.png',badgeColor:'from-purple-500 to-pink-500',link:'/profile?tab=imports'});
          }catch{ /* Keep native notifications if the private history is unavailable. */ }}
          if(continuationResult.status==='fulfilled'&&continuationResult.value.ok){try{
            const data=await continuationResult.value.json();for(const item of data.continuations||[])if(!rymAlbums.has(item.albumId))notifs.push({id:item.id,type:'continuation',category:'Completa tu reseña',title:item.title,description:item.totalTracks===1?`Ya calificaste esta canción en ${item.sourceTitle}. Usa tu nota y reseña el sencillo.`:`Ya calificaste ${item.matchedTracks} de sus ${item.totalTracks} canciones. Usa tus notas y completa la reseña.`,icon:'🎶',image:item.image,badgeColor:'from-cyan-500 to-purple-500',link:item.link});
          }catch{ /* Existing notices remain available during a retry. */ }}
        }

        // A. BUZÓN DE CANCIONES (Recomendaciones recibidas)
        try {
          const mailboxItems = await supabaseService.getReceivedSongRecommendations(
            user.email,
            user.id
          );
          if (Array.isArray(mailboxItems)) {
            mailboxItems.forEach((item) => {
              notifs.push({
                id: `mailbox_${item.id}`,
                type: 'mailbox',
                category: 'Buzón Musical',
                title: `💌 ¡Canción recibida en tu Buzón!`,
                description: `${item.sender_name || item.sender_email || 'Un miembro'} te dedicó "${item.song_title}" de ${item.artist_name}${
                  item.message ? ` — "${item.message}"` : ''
                }`,
                icon: '💌',
                image: item.album_cover_url || item.sender_avatar || null,
                avatar: item.sender_avatar || null,
                badgeColor: 'from-pink-500 to-rose-500',
                link: '/profile?tab=mailbox',
                itemData: item,
              });
            });
          }
        } catch (mbErr) {
          console.warn('Error fetching mailbox notifications:', mbErr);
        }

        // B. RESEÑAS A TUS ÁLBUMES PROPUESTOS
        try {
          if (user.id) {
            const { data: userEntries, error: poolErr } = await supabase
              .from('public_pool_entries')
              .select('album_id')
              .eq('user_id', user.id);

            const userAlbumIds = (!poolErr && Array.isArray(userEntries))
              ? userEntries.map((e) => e.album_id).filter(Boolean)
              : [];

            if (userAlbumIds.length > 0) {
              const { data: userAlbums } = await supabase
                .from('albums')
                .select('id, album_name, artist_name, image_url')
                .in('id', userAlbumIds);

              if (Array.isArray(userAlbums) && userAlbums.length > 0) {
                const albumsMap = new Map(userAlbums.map((a) => [a.id, a]));

                const { data: reviews, error: revErr } = await supabase
                  .from('public_reviews')
                  .select('*')
                  .in('album_id', userAlbumIds)
                  .order('created_at', { ascending: false })
                  .limit(40);

              if (!revErr && Array.isArray(reviews)) {
                reviews.forEach((rev) => {
                  const revEmail = (rev.reviewer_email || '').toLowerCase().trim();
                  const revName = (rev.reviewer_name || '').toLowerCase().trim();

                  // Filtrar reseñas hechas por el mismo usuario
                  if (
                    (uEmail && revEmail === uEmail) ||
                    (uName && revName === uName)
                  ) {
                    return;
                  }

                  const targetAlbum = albumsMap.get(rev.album_id);
                  const albTitle = targetAlbum ? targetAlbum.album_name : 'tu álbum';
                  const artistTitle = targetAlbum ? ` (${targetAlbum.artist_name})` : '';
                  const scoreVal = rev.rating_general ? `★ ${rev.rating_general}/10` : '★ Evaluado';

                  notifs.push({
                    id: `review_${rev.id}`,
                    type: 'review',
                    category: 'Reseñas a tu Álbum',
                    title: `⭐ ¡Nueva reseña en "${albTitle}"!`,
                    description: `${rev.reviewer_name || 'Un miembro'} calificó ${albTitle}${artistTitle} con ${scoreVal}${
                      rev.comment ? `: "${rev.comment}"` : ''
                    }`,
                    icon: '⭐',
                    image: targetAlbum?.image_url || null,
                    avatar: rev.reviewer_avatar || null,
                    badgeColor: 'from-amber-500 to-yellow-500',
                    link: '/reviews',
                    itemData: { review: rev, album: targetAlbum },
                  });
                });
              }
            }
          }
        }
      } catch (revQueryErr) {
        console.warn('Error fetching review notifications:', revQueryErr);
      }

      // C. ESTRENOS DE ÁLBUMES SUSCRITOS (Upcoming Releases estrenados)
      try {
          const todayStr = new Date().toISOString().split('T')[0];
          let query = supabase
            .from('upcoming_notifications')
            .select('*')
            .lte('release_date', todayStr);

          const orFilters = [];
          if (user.id) orFilters.push(`user_id.eq.${user.id}`);
          if (uEmail) orFilters.push(`email.eq.${uEmail}`);

          if (orFilters.length > 0) {
            query = query.or(orFilters.join(','));
            const { data: upcomingReleases, error: upErr } = await query;

            if (!upErr && Array.isArray(upcomingReleases) && upcomingReleases.length > 0) {
              const albumNames = upcomingReleases.map((r) => r.album_name).filter(Boolean);

              const { data: matchedAlbums } = await supabase
                .from('albums')
                .select('id, album_name, artist_name, image_url')
                .in('album_name', albumNames);

              const albumsByName = new Map();
              if (Array.isArray(matchedAlbums)) {
                matchedAlbums.forEach((a) => {
                  if (a.album_name) albumsByName.set(a.album_name.toLowerCase(), a);
                });
              }

              upcomingReleases.forEach((item) => {
                const matched = albumsByName.get(item.album_name?.toLowerCase());
                const targetId = matched?.id || item.album_id;
                const targetImage = matched?.image_url || null;

                notifs.push({
                  id: `upcoming_${item.id}`,
                  type: 'upcoming_release',
                  category: 'Estreno Oficial',
                  title: `🎉 ¡"${item.album_name}" ya se estrenó!`,
                  description: `El álbum de ${item.artist_name} que estabas esperando ya está disponible. ¡Escúchalo y califícalo en Musiclub!`,
                  icon: '🎉',
                  image: targetImage,
                  badgeColor: 'from-fuchsia-500 to-pink-500',
                  link: targetId ? `/albumes/${targetId}` : '/catalogo',
                  itemData: { upcoming: item, album: matched },
                });
              });
            }
          }
        } catch (upNotifErr) {
          console.warn('Error fetching upcoming notifications:', upNotifErr);
        }
      }

      // 3. ESTRENOS SUSCRITOS EN ALMACENAMIENTO LOCAL (Navegador)
      try {
        if (typeof window !== 'undefined') {
          const rawLocal = localStorage.getItem('musiclub_upcoming_notifs');
          if (rawLocal) {
            const localList = JSON.parse(rawLocal);
            const todayStr = new Date().toISOString().split('T')[0];
            const dueList = Array.isArray(localList)
              ? localList.filter((item) => item.releaseDate && item.releaseDate <= todayStr)
              : [];

            dueList.forEach((item) => {
              const notifId = `upcoming_local_${item.albumId || item.albumName}`;
              if (!notifs.some((n) => n.id === notifId || n.title?.includes(item.albumName))) {
                notifs.push({
                  id: notifId,
                  type: 'upcoming_release',
                  category: 'Estreno Oficial',
                  title: `🎉 ¡"${item.albumName}" ya se estrenó!`,
                  description: `El álbum de ${item.artistName} que estabas esperando ya está disponible. ¡Escúchalo y califícalo en Musiclub!`,
                  icon: '🎉',
                  image: item.imageUrl || null,
                  badgeColor: 'from-fuchsia-500 to-pink-500',
                  link: item.albumId ? `/albumes/${item.albumId}` : '/catalogo',
                  itemData: item,
                });
              }
            });
          }
        }
      } catch (localUpErr) {
        console.warn('Error checking local upcoming subscriptions:', localUpErr);
      }

      let storage;try {storage=typeof window!=='undefined'?window.localStorage:null;}catch{ /* Restricted browser storage. */ }
      return dateDeliveredNotifications(notifs,{owner:userKey,userId:user?.id,storage,request:authenticatedFetch});
      });
      if(account.current===userKey){setNotificationOwner(userKey);setRawNotifications(notifs);}
    } catch (err) {
      console.warn('Error fetching notifications:', err);
    } finally {
      if(account.current===userKey)setLoading(false);
    }
  }, [user?.id,user?.email,user?.name,userKey]);

  // Carga inicial y recarga al cambiar usuario
  useEffect(() => {
    fetchNotifications();
    // External editions are verified after the first response. Refresh once
    // they can have arrived, without polling every notification continuously.
    let continuationTimer=user?.id?window.setTimeout(()=>fetchNotifications(true),30000):null;
    const refresh=()=>{if(document.visibilityState==='visible')fetchNotifications();};
    const reviewSaved=()=>{fetchNotifications(true);window.clearTimeout(continuationTimer);continuationTimer=window.setTimeout(()=>fetchNotifications(true),30000);};
    window.addEventListener('musiclub:review-saved',reviewSaved);
    window.addEventListener('musiclub:rym-updated',reviewSaved);
    window.addEventListener('focus',refresh);
    document.addEventListener('visibilitychange',refresh);
    return()=>{window.clearTimeout(continuationTimer);window.removeEventListener('musiclub:review-saved',reviewSaved);window.removeEventListener('musiclub:rym-updated',reviewSaved);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};
  }, [fetchNotifications]);

  // Filtrar notificaciones eliminadas
  const notifications = useMemo(() => {
    const deletedSet = new Set(deletedIds);
    if(notificationOwner!==userKey)return [];
    return rawNotifications.filter((n) => !deletedSet.has(n.id));
  }, [rawNotifications, deletedIds,notificationOwner,userKey]);

  // Notificaciones no leídas
  const unreadCount = useMemo(() => {
    const readSet = new Set(readIds);
    return notifications.filter((n) => !readSet.has(n.id)).length;
  }, [notifications, readIds]);

  // Marcar una como leída
  const markAsRead = useCallback(
    (id) => {
      if (!id) return;
      if (!readIds.includes(id)) {
        const next = [...readIds, id];
        saveReadIds(next);
      }
    },
    [readIds, saveReadIds]
  );

  // Marcar todas las activas como leídas
  const markAllAsRead = useCallback(() => {
    const allActiveIds = notifications.map((n) => n.id);
    const combined = Array.from(new Set([...readIds, ...allActiveIds]));
    saveReadIds(combined);
  }, [notifications, readIds, saveReadIds]);

  // Eliminar una notificación individual
  const deleteNotification = useCallback(
    (id) => {
      if (!id) return;
      if (!deletedIds.includes(id)) {
        const next = [...deletedIds, id];
        saveDeletedIds(next);
      }
    },
    [deletedIds, saveDeletedIds]
  );

  // Limpiar / eliminar todas las notificaciones
  const clearAllNotifications = useCallback(() => {
    const allActiveIds = notifications.map((n) => n.id);
    const combined = Array.from(new Set([...deletedIds, ...allActiveIds]));
    saveDeletedIds(combined);
  }, [notifications, deletedIds, saveDeletedIds]);

  return {
    notifications,
    unreadCount,
    loading,
    readIds,
    isRead: (id) => readIds.includes(id),
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
    refreshNotifications: fetchNotifications,
  };
}
