// Jeu en français seulement pour cette version : tr() ne fait que remplacer les variables.
export const langue=()=>'fr';export const manque=new Set();
export const tr=(s,v)=>v?s.replace(/\{(\w+)\}/g,(m,k)=>v[k]??m):s;
export function choisit(){document.documentElement.lang='fr';document.title='La Place du pauvre'}
