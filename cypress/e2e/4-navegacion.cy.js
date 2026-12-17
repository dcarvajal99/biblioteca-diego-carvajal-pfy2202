// Flujo 4: navegación general. Menú, recarga de una ruta interna, dirección inexistente y el
// sitio en la pantalla de un teléfono.
describe('Navegación', () => {
    it('X8 el menú navega entre catálogo y usuarios, y una ruta interna se recarga sin perderse', () => {
        cy.visitar('');
        cy.get('nav[aria-label="Menú principal"]').contains('a', 'Usuarios').click();
        cy.url().should('match', /\/usuarios$/);
        cy.title().should('eq', 'Usuarios | Lecturas para Todos');
        cy.reload();
        cy.contains('12 usuarios');
        cy.get('nav[aria-label="Menú principal"]').contains('a', 'Catálogo').click();
        cy.contains('Mostrando 10 de 12 libros de Novela');
    });

    it('X9 una dirección que no existe ofrece volver; en un teléfono el catálogo y los usuarios caben sin desborde', () => {
        cy.visitar('usuarios');
        cy.contains('12 usuarios');
        cy.visitar('prestamos', { noExiste: true });
        cy.contains('h1', 'Página no encontrada');
        cy.contains('code', '/prestamos');
        cy.contains('a', 'Ir al catálogo').click();

        cy.viewport(390, 844);
        cy.contains('Mostrando 10 de 12 libros de Novela');
        cy.get('article').first().invoke('outerWidth').should('be.greaterThan', 330);
        cy.document().its('documentElement.scrollWidth').should('be.lte', 390);
        cy.screenshot('07-telefono', { capture: 'viewport' });

        // El listado de usuarios también cabe: la tabla se desplaza dentro de su marco, no la página.
        cy.get('nav[aria-label="Menú principal"]').contains('a', 'Usuarios').click();
        cy.contains('12 usuarios');
        cy.document().its('documentElement.scrollWidth').should('be.lte', 390);
    });
});
