// Configuración de Cypress para las pruebas E2E (cypress/e2e). Prueba la compilación para Cypress
// que sirve `npm run e2e:servidor` (igual a la publicada, pero con el código instrumentado por
// istanbul), en la misma subcarpeta que GitHub Pages. @cypress/code-coverage junta lo que recorre
// cada prueba en .nyc_output y, al terminar, `nyc report` arma el informe en cobertura-e2e/.
import codigoCubierto from '@cypress/code-coverage/task';
import { defineConfig } from 'cypress';

export default defineConfig({
    e2e: {
        baseUrl: 'http://localhost:4186/biblioteca-diego-carvajal-pfy2202/',
        specPattern: 'cypress/e2e/**/*.cy.js',
        supportFile: 'cypress/support/e2e.js',
        viewportWidth: 1280,
        viewportHeight: 800,
        // Las capturas de cada paso importante quedan en cypress/screenshots (evidencia de la entrega).
        screenshotsFolder: 'cypress/screenshots',
        video: false,
        // Margen para la primera carga: el Service Worker de MSW se instala antes de la primera consulta.
        defaultCommandTimeout: 8000,
        setupNodeEvents(on, config) {
            codigoCubierto(on, config);
            return config;
        },
        env: { codeCoverage: { exclude: ['src/mocks/**'] } },
    },
});
