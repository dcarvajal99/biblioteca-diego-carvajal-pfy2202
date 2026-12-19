import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createInstrumenter } from 'istanbul-lib-instrument';
import { PAGINAS_PUBLICADAS } from './src/rutas/paginasPublicadas.js';

const BASE = '/biblioteca-diego-carvajal-pfy2202/';
// Carpeta del código fuente, con su barra final (lo que mide la cobertura E2E).
const FUENTES = resolve('src') + '/';

// GitHub Pages no conoce las rutas de React Router: al recargar /usuarios busca un archivo con ese
// nombre. Para cada página de PAGINAS_PUBLICADAS se copia index.html como <ruta>.html, que Pages
// sirve con estado 200, y React Router dibuja la página que corresponde. La copia 404.html
// atiende todo lo demás: responde 404, pero carga la misma aplicación y React Router muestra su
// página no encontrada.
function copiarRutas() {
    return {
        name: 'copiar-rutas',
        apply: 'build',
        writeBundle(opciones) {
            const indice = join(opciones.dir, 'index.html');
            for (const ruta of [...PAGINAS_PUBLICADAS, '404']) {
                const destino = join(opciones.dir, ruta + '.html');
                mkdirSync(dirname(destino), { recursive: true });
                copyFileSync(indice, destino);
            }
        },
    };
}

// Cobertura de las pruebas E2E: en la compilación para Cypress (modo e2e) cada archivo de src/
// (salvo el backend simulado) se instrumenta con istanbul antes de transformar el JSX, sobre el
// código fuente original. El navegador va anotando en window.__coverage__ qué instrucciones,
// ramas y funciones se ejecutan, y @cypress/code-coverage lo junta después de cada prueba.
function instrumentarCobertura() {
    const instrumentador = createInstrumenter({
        coverageGlobalScope: 'globalThis',
        coverageGlobalScopeFunc: false,
        esModules: true,
        produceSourceMap: true,
        parserPlugins: ['jsx'],
    });
    return {
        name: 'instrumentar-cobertura',
        apply: 'build',
        enforce: 'pre',
        transform(codigo, id) {
            // Solo el código del proyecto: algunas dependencias también tienen una carpeta src/.
            const archivo = id.split('?')[0];
            if (!archivo.startsWith(FUENTES) || !/\.jsx?$/.test(archivo) || archivo.startsWith(FUENTES + 'mocks/')) return null;
            const instrumentado = instrumentador.instrumentSync(codigo, archivo);
            return { code: instrumentado, map: instrumentador.lastSourceMap() };
        },
    };
}

export default defineConfig(({ mode }) => ({
    // GitHub Pages publica el repositorio en esta subcarpeta; main.jsx usa la misma base para React Router.
    base: BASE,
    plugins: [
        react(),
        tailwindcss(),
        copiarRutas(),
        // Solo en la compilación para Cypress (npm run build:e2e): mide la cobertura E2E. La versión
        // publicada no lleva esa instrumentación (scripts/revisar-publicacion.js lo comprueba).
        mode === 'e2e' && instrumentarCobertura(),
    ],
    // El archivo principal (React, Redux Toolkit, Apollo Client y la librería graphql, unos 740 kB sin
    // comprimir) y MSW con el esquema simulado son los dos archivos grandes; se aceptan sin advertencia.
    build: { chunkSizeWarningLimit: 800, sourcemap: mode === 'e2e' },
    // Las pruebas unitarias las corre Jest (jest.config.js), no Vite.
}));
