// Soporte de Cypress: se carga antes de cada archivo de pruebas E2E.
//   - @cypress/code-coverage junta la cobertura que deja el código instrumentado por istanbul
//     (window.__coverage__) después de cada prueba.
//   - Comandos propios para abrir una página y encontrar un libro por su título.
import '@cypress/code-coverage/support';

// Abre una página del sitio. Sin barras de desplazamiento en las capturas de evidencia.
// `noExiste`: la dirección no existe en el sitio publicado (GitHub Pages responde 404, pero carga
// la aplicación igual), así Cypress no se detiene por el estado HTTP.
Cypress.Commands.add('visitar', (ruta = '', { noExiste = false } = {}) => {
    cy.visit(ruta, {
        failOnStatusCode: !noExiste,
        onLoad(ventana) {
            ventana.document.documentElement.style.scrollbarWidth = 'none';
        },
    });
});

// La tarjeta de un libro en el catálogo, por su título.
Cypress.Commands.add('tarjeta', (titulo) => cy.contains('article', titulo));
