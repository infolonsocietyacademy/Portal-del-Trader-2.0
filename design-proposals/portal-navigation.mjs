// A single route catalog drives page names and the only navigation menu.
export const PORTAL_SECTIONS=[
 {group:'General',pages:[['inicio','Inicio'],['calendario','Calendario']]},
 {group:'Trading',pages:[['cuentas','Cuentas MT5'],['historial','Historial'],['checklist','Checklist'],['ranking','Ranking'],['copy','Copy Trading'],['flow','Institutional Flow']]},
 {group:'Academia',pages:[['clases','Clases'],['academia','Biblioteca'],['noticias','Noticias']]},
 {group:'Mi cuenta',pages:[['perfil','Perfil'],['metas','Metas'],['membresia','Membresía'],['notificaciones','Notificaciones']]}
];
export const ADMIN_SECTIONS=[
 {group:'General',pages:[['admin','Panel administrativo']]},
 {group:'Comunidad',pages:[['estudiantes','Estudiantes'],['solicitudes','Solicitudes'],['licencias','Licencias'],['gestion-clases','Gestionar clases']]},
 {group:'Finanzas',pages:[['facturacion','Facturación'],['rebates','Volumen y rebates'],['comprobantes','Comprobantes']]},
 {group:'Trading',pages:[['conector','OLFX CONNECT'],['rendimiento','Rendimiento']]},
 {group:'Comunicación',pages:[['mensajes','Mensajes'],['recordatorios','Recordatorios']]},
 {group:'Sistema',pages:[['sistema','Mantenimiento']]}
];
export const PAGE_INFO=Object.fromEntries([...PORTAL_SECTIONS,...ADMIN_SECTIONS].flatMap(section=>section.pages.map(([route,title])=>[route,{title,group:section.group,admin:ADMIN_SECTIONS.includes(section)}])));
export const ALIASES={resultados:'inicio',cuenta:'perfil',herramientas:'inicio'};
export function canonicalRoute(hash=''){const key=String(hash).replace(/^#/,'');return Object.hasOwn(ALIASES,key)?ALIASES[key]:(Object.hasOwn(PAGE_INFO,key)?key:'inicio');}
export const ACCOUNT_ROUTES=new Set(['inicio','calendario','historial','metas']);
