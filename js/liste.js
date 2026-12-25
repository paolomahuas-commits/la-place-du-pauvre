// Ce que le village reproche, ce que Louise répare : l'effet sur la Convive.
export const FAUTES={f_porte:1,f_pain:1,f_tronc:1,f_alliance:1};export const BONNES={b_pain:1,b_chat:1,b_cierge:1};
export const CLES=[...Object.keys(FAUTES),...Object.keys(BONNES)];
export const fautes=E=>Object.keys(FAUTES).filter(k=>E[k]),bonnes=E=>Object.keys(BONNES).filter(k=>E[k]);
export const niveau=E=>Math.max(0,fautes(E).length-bonnes(E).length);
