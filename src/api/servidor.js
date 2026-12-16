// Dirección de las APIs y espera al servidor simulado. Las APIs viven junto al sitio
// (/biblioteca-diego-carvajal-pfy2202/api/... y .../graphql). main.jsx inicia el Service Worker de
// MSW en paralelo con el primer dibujo: las consultas REST y GraphQL esperan a que esté listo.
let servidorListo = Promise.resolve();

export function esperarServidor(promesa) {
    servidorListo = promesa;
}

export function servidorDisponible() {
    return servidorListo;
}

function urlDelSitio(ruta) {
    const base = globalThis.location?.href ?? 'http://localhost/';
    return new URL(import.meta.env.BASE_URL + ruta, base).href;
}

export const urlApi = () => urlDelSitio('api/');
export const urlGraphQL = () => urlDelSitio('graphql');
