// Ayudante de las pruebas de componentes: dibuja el sitio completo (App con el store de Redux,
// Apollo y el árbol de rutas) en la dirección pedida, con React Testing Library y en modo
// estricto, como main.jsx. createMemoryRouter reemplaza al enrutador del navegador: la dirección
// vive en memoria y cada prueba elige dónde parte. Las APIs las responde MSW (pruebas/servidor.js).
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { createMemoryRouter } from 'react-router';
import App from '../src/App.jsx';
import { crearClienteGraphQL } from '../src/graphql/cliente.js';
import { rutas } from '../src/rutas/rutas.jsx';
import { crearStore } from '../src/store/store.js';

// `ruta` puede ser una lista: el historial del navegador, que termina en la página abierta.
// `estado`: estado inicial de Redux (por ejemplo, filtros ya elegidos).
export function dibujarSitio(ruta = '/', { estado } = {}) {
    const historial = Array.isArray(ruta) ? ruta : [ruta];
    const enrutador = createMemoryRouter(rutas, { initialEntries: historial, initialIndex: historial.length - 1 });
    const store = crearStore(estado);
    const usuario = userEvent.setup();
    const resultado = render(
        <StrictMode>
            <App store={store} enrutador={enrutador} clienteGraphQL={crearClienteGraphQL()} />
        </StrictMode>,
    );
    return { usuario, enrutador, store, ...resultado };
}
