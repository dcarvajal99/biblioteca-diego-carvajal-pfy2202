// Flujo 3: usuarios y sus préstamos. Busca un usuario, filtra a quienes tienen atrasos, abre la
// ficha de uno y revisa cada libro pedido con sus fechas; la búsqueda se conserva al volver.
describe('Usuarios y sus préstamos', () => {
    it('X5 filtra a los usuarios con atrasos y abre la ficha con sus libros y fechas', () => {
        cy.visitar('usuarios');
        cy.contains('12 usuarios');
        cy.contains('button', 'Con atrasos').click();
        cy.get('tbody tr').should('have.length', 4);
        cy.contains('tr', 'Agustín Reyes').within(() => {
            cy.contains('a', 'Rayuela');
            cy.contains('Atrasado: debía devolverlo el 6 dic 2026');
        });
        cy.screenshot('05-usuarios-atrasos', { capture: 'viewport' });

        cy.contains('a', 'Agustín Reyes').click();
        cy.contains('h1', 'Agustín Reyes');
        cy.contains('tr', 'El nombre del viento').within(() => {
            cy.contains('Patrick Rothfuss');
            cy.contains('ISBN 978-956-00-0254-9');
            cy.contains('15 nov 2026');
            cy.contains('6 dic 2026');
            cy.contains('Atrasado');
        });
        cy.screenshot('06-usuario', { capture: 'viewport' });
    });

    it('X6 busca sin tildes y la búsqueda (en Redux) sigue al volver desde la ficha', () => {
        cy.visitar('usuarios');
        cy.get('input[type="search"]').type('matias');
        cy.contains('1 de 12 usuarios');
        cy.contains('a', 'Matías González').click();
        cy.contains('h1', 'Matías González');
        cy.get('nav[aria-label="Ruta de navegación"]').contains('a', 'Usuarios').click();
        cy.contains('1 de 12 usuarios');
        cy.get('input[type="search"]').should('have.value', 'matias');
    });

    it('X7 un usuario inexistente muestra el aviso y vuelve al listado', () => {
        cy.visitar('usuarios/u-nadie', { noExiste: true });
        cy.contains('h1', 'Usuario no encontrado');
        cy.contains('a', 'Ver los usuarios').click();
        cy.contains('12 usuarios');
    });
});
