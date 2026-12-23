export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const tiempo = (t) => { if (t == null) return '—'; const c = Math.floor(t * 100 + 1e-6), m = Math.floor(c / 6000); return `${m}:${String(Math.floor(c / 100) % 60).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}`; };
export const plata = (n) => '$ ' + Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, '.');
