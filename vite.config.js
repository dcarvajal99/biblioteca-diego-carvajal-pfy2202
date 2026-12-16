import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import istanbul from 'vite-plugin-istanbul';
import { PAGINAS_PUBLICADAS } from './src/rutas/paginasPublicadas.js';

const BASE = '/biblioteca-diego-carvajal-pfy2202/';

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

export default defineConfig(({ mode }) => ({
    // GitHub Pages publica el repositorio en esta subcarpeta; main.jsx usa la misma base para React Router.
    base: BASE,
    plugins: [
        react(),
        tailwindcss(),
        copiarRutas(),
        // Solo en la compilación para Cypress (npm run build:e2e, modo e2e): istanbul instrumenta el
        // código de src/ para medir qué partes recorren las pruebas E2E (cobertura E2E). La versión
        // publicada no lleva esa instrumentación (scripts/revisar-publicacion.js lo comprueba).
        mode === 'e2e' && istanbul({ include: 'src/**/*', exclude: ['node_modules', 'src/mocks/**'], extension: ['.js', '.jsx'], forceBuildInstrument: true }),
    ],
    // El archivo principal (React, Redux Toolkit, Apollo Client y la librería graphql, unos 740 kB sin
    // comprimir) y MSW con el esquema simulado son los dos archivos grandes; se aceptan sin advertencia.
    build: { chunkSizeWarningLimit: 800, sourcemap: mode === 'e2e' },
    // Las pruebas unitarias las corre Jest (jest.config.js), no Vite.
}));
