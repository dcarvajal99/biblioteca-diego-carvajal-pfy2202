// Se ejecuta antes de cada archivo de pruebas (setupFilesAfterEnv en jest.config.js).
import '@testing-library/jest-dom';
import { esperarServidor } from '../src/api/servidor.js';
import { servidor } from './servidor.js';

// La implementación de jsdom no desplaza la ventana (la plantilla vuelve arriba al cambiar de
// página): se reemplaza por una función simulada.
window.scrollTo = jest.fn();

// Una petición que ningún handler atiende es un error: así ninguna prueba llega a la red real.
beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }));
afterAll(() => servidor.close());

// Cada prueba parte con el servidor simulado listo y sin respuestas cambiadas por otra prueba.
// El store de Redux y el cliente de Apollo son nuevos en cada prueba (pruebas/sitio.jsx).
beforeEach(() => esperarServidor(Promise.resolve()));
afterEach(() => {
    servidor.resetHandlers();
    servidor.events.removeAllListeners();
});
