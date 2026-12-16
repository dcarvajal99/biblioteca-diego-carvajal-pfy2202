// Flujo 1: explorar el catálogo. La persona ve los libros de un género (como mucho 10), cambia de
// género, ordena, filtra los disponibles y vuelve al género anterior con el botón Atrás.
describe('Catálogo por género', () => {
    it('X1 muestra 10 de los 12 libros de Novela con copias y prestatarios, y cambia de género', () => {
        cy.visitar('');
        cy.contains('h1', 'Catálogo');
        cy.contains('Mostrando 10 de 12 libros de Novela (se muestran hasta 10 por género)');
        cy.get('article').should('have.length', 10);
        cy.tarjeta('Cien años de soledad').within(() => {
            cy.contains('ISBN 978-956-00-0100-9');
            cy.contains('3 prestadas');
            cy.contains('2 disponibles');
            cy.contains('a', 'Tomás Silva');
        });
        cy.tarjeta('El túnel').contains('Atrasado');
        cy.screenshot('02-catalogo', { capture: 'viewport' });

        cy.contains('button', 'Fantasía').click();
        cy.url().should('include', '?genero=fantasia');
        cy.contains('5 libros de Fantasía');
        cy.get('article').should('have.length', 5);
        cy.go('back');
        cy.contains('Mostrando 10 de 12 libros de Novela');
    });

    it('X2 ordena por disponibles y deja solo los libros con copias disponibles', () => {
        cy.visitar('?genero=ciencia-ficcion');
        cy.contains('6 libros de Ciencia ficción');
        cy.get('select').select('Más disponibles');
        cy.get('article h2').first().should('have.text', '1984');
        cy.contains('label', 'Solo libros con copias disponibles').click();
        cy.contains('4 libros de Ciencia ficción con copias disponibles');
        cy.contains('article', 'Dune').should('not.exist');
        cy.screenshot('03-filtro-disponibles', { capture: 'viewport' });
    });
});
