// Flujo 2: la ficha de un libro. Desde el catálogo abre un libro: sus datos (REST) y sus
// préstamos vigentes y anteriores (GraphQL); desde ahí llega a la ficha de un usuario.
describe('Ficha de un libro', () => {
    it('X3 abre un libro desde el catálogo y ve quién lo tiene y su historial', () => {
        cy.visitar('');
        cy.tarjeta('Cien años de soledad').contains('a', 'Cien años de soledad').click();
        cy.url().should('include', '/libros/cien-anos-de-soledad');
        cy.contains('h1', 'Cien años de soledad');
        cy.contains('dd', '978-956-00-0100-9');
        cy.get('table').first().find('tbody tr').should('have.length', 3);
        cy.contains('table', 'Isidora Pérez').contains('Devuelto el 20 oct 2026');
        cy.screenshot('04-libro', { capture: 'viewport' });

        cy.get('table').first().contains('a', 'Camila Rojas').click();
        cy.contains('h1', 'Camila Rojas');
    });

    it('X4 un libro inexistente muestra el aviso sin «Reintentar» y vuelve al catálogo', () => {
        cy.visitar('libros/el-libro-perdido', { noExiste: true });
        cy.contains('h1', 'Libro no encontrado');
        cy.contains('No existe el libro «el-libro-perdido».');
        cy.contains('button', 'Reintentar').should('not.exist');
        cy.screenshot('08-libro-inexistente', { capture: 'viewport' });
        cy.contains('a', 'Ver el catálogo').click();
        cy.contains('Mostrando 10 de 12 libros de Novela');
    });
});
