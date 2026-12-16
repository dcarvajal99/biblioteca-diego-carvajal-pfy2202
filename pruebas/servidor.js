// Servidor MSW de las pruebas: los mismos handlers que usa el navegador (src/mocks/handlers.js),
// levantados en Node. Responde todas las integraciones con el backend: la API REST (catálogo y
// usuarios) y la API GraphQL (préstamos). Una prueba puede cambiar una respuesta con
// servidor.use(...); se restablece al terminar cada prueba (pruebas/configuracion.js).
import { setupServer } from 'msw/node';
import { handlers } from '../src/mocks/handlers.js';

export const servidor = setupServer(...handlers);

// Registra las peticiones que recibe el servidor desde ahora: «GET /api/libros?genero=novela»,
// «POST /graphql PrestatariosDelGenero»... Sirve para comprobar qué se pidió y qué no.
export function registrarPeticiones() {
    const peticiones = [];
    servidor.events.on('request:start', async ({ request }) => {
        const url = new URL(request.url);
        const ruta = url.pathname.replace('/biblioteca-diego-carvajal-pfy2202', '') + url.search;
        const operacion = url.pathname.endsWith('/graphql') ? ' ' + (await request.clone().json()).operationName : '';
        peticiones.push(request.method + ' ' + ruta + operacion);
    });
    return peticiones;
}

// URL absoluta de una API del sitio, para las pruebas que llaman a fetch directamente.
export const url = (ruta) => 'http://localhost/biblioteca-diego-carvajal-pfy2202/' + ruta;
