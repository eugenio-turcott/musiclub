'use client';

import {Suspense,useState} from 'react';
import Link from 'next/link';
import {usePathname,useSearchParams} from 'next/navigation';
import {useAuth} from '../hooks/useAuth';
import {Footer} from './Footer';
import {UiIcon} from './UiIcon';
import styles from './AdminWorkspace.module.css';

const groups = [
  {title:'Comunidad',items:[
    ['Pool semanal','/admin','pool'], ['Temporadas','/admin?tab=seasons','trophy'],
    ['Moderación de reseñas','/admin?tab=reviews','review'], ['Usuarios y perfiles','/admin?tab=users','users'],
  ]},
  {title:'Catálogo',items:[
    ['Catálogo musical','/admin?tab=catalog','disc'], ['Géneros pendientes','/admin/generos','tag'],
    ['Vinilos de géneros','/admin/vinilos','vinyl'], ['Guías de Pintadisco','/admin/pintadisco','brush'],
  ]},
  {title:'Ediciones y publicación',items:[
    ['Grammys','/admin/grammys','gramophone'], ['Musiclub 2026','/2026','calendar'],
    ['Publicación en Google','/admin/publicacion','search'],
  ]},
];

function Sidebar(){
  const pathname=usePathname(), params=useSearchParams();
  const [expanded,setExpanded]=useState(false);
  const active=pathname==='/admin'&&params.get('tab')?`${pathname}?tab=${params.get('tab')}`:pathname;
  return <aside className={styles.sidebar}>
    <div className={styles.identity}><UiIcon name="shield" size={24}/><b>Administración</b></div>
    <button type="button" className={styles.mobileToggle} aria-expanded={expanded} aria-controls="musiclub-admin-menu" onClick={()=>setExpanded(value=>!value)}>
      <UiIcon name="shield" size={21}/> Administración <UiIcon name={expanded?'arrowUp':'arrowDown'} size={18}/>
    </button>
    <nav id="musiclub-admin-menu" aria-label="Menú de administración" data-expanded={expanded} className={styles.nav}>
      {groups.map(group=><div key={group.title} className={styles.group}>
        <p>{group.title}</p>
        {group.items.map(([label,href,icon])=><Link key={href} href={href} aria-current={active===href?'page':undefined}
          onClick={()=>setExpanded(false)}><UiIcon name={icon} size={19} tone="inherit"/>{label}</Link>)}
      </div>)}
    </nav>
  </aside>;
}

export default function AdminWorkspace({children}){
  const {isAdmin}=useAuth();
  return <div className={styles.workspace}>
    <div className={styles.layout} data-is-admin={isAdmin}>
      {isAdmin&&<Suspense><Sidebar/></Suspense>}
      <div className={styles.content}>{children}</div>
    </div>
    {isAdmin&&<Footer showAd={false}/>}
  </div>;
}
