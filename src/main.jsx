// Punto de entrada. Se inicia el servidor simulado (MSW) y, al mismo tiempo, se dibuja la
// aplicación: la cabecera aparece sin esperar al mock, y solo las consultas REST y GraphQL
// esperan a que esté listo (api/servidor.js). El sitio no tiene un backend real: el mock queda
// activo también en la versión publicada.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import App from './App.jsx';
import { esperarServidor } from './api/servidor.js';
import { crearClienteGraphQL } from './graphql/cliente.js';
import { rutas } from './rutas/rutas.jsx';
import { crearStore } from './store/store.js';
import '@fontsource-variable/inter';
import './estilos.css';

async function iniciarServidorSimulado() {
    const { worker } = await import('./mocks/browser.js');
    return worker.start({
        // El Service Worker vive junto al sitio, dentro de su subcarpeta.
        serviceWorker: { url: import.meta.env.BASE_URL + 'mockServiceWorker.js' },
        // Lo que no es /api ni /graphql (fuentes, imágenes) pasa sin tocar.
        onUnhandledRequest: 'bypass',
        // En la versión publicada no se anota cada petición en la consola.
        quiet: import.meta.env.PROD,
    });
}

const raiz = createRoot(document.getElementById('raiz'));
const servidor = iniciarServidorSimulado();
esperarServidor(servidor);

const enrutador = createBrowserRouter(rutas, { basename: import.meta.env.BASE_URL });

raiz.render(
    <StrictMode>
        <App store={crearStore()} enrutador={enrutador} clienteGraphQL={crearClienteGraphQL()} />
    </StrictMode>
);

servidor.catch(() => {
    // Sin Service Worker (por ejemplo, en navegación privada de algunos navegadores) no hay API.
    raiz.render(
        <p className="m-8 max-w-xl">
            No se pudo iniciar el servidor simulado de Lecturas para Todos. Este sitio necesita un navegador con
            Service Workers activos: prueba en una ventana normal de Chrome, Edge, Firefox o Safari.
        </p>
    );
});
