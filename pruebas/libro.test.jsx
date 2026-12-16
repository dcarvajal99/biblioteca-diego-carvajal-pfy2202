// Casos L: la ficha de un libro (REST) con sus préstamos (GraphQL). Ver pruebas/matriz-de-casos.md.
import { screen, within } from '@testing-library/react';
import { graphql, http, HttpResponse } from 'msw';
import { registrarPeticiones, servidor } from './servidor.js';
import { dibujarSitio } from './sitio.jsx';

const tabla = (nombre) => screen.getByRole('table', { name: nombre });
const filas = (nombre) => within(tabla(nombre)).getAllByRole('row').slice(1);

describe('Ficha de un libro', () => {
    test('L1 junta la ficha REST (autor, ISBN, año, género, copias) con los préstamos de GraphQL', async () => {
        dibujarSitio('/libros/rayuela');
        expect(await screen.findByRole('heading', { level: 1, name: 'Rayuela' })).toBeInTheDocument();
        expect(document.title).toBe('Rayuela | Lecturas para Todos');
        expect(screen.getByText('Julio Cortázar')).toBeInTheDocument();
        expect(screen.getByText('978-956-00-0114-6')).toBeInTheDocument();
        expect(screen.getByText('3 prestadas')).toBeInTheDocument();
        expect(screen.getByText('0 disponibles')).toBeInTheDocument();
        expect(await screen.findByText('Novela', { selector: 'dd' })).toBeInTheDocument();

        await screen.findByRole('table', { name: 'Copias prestadas hoy' });
        expect(filas('Copias prestadas hoy')).toHaveLength(3);
        expect(within(filas('Copias prestadas hoy')[0]).getByRole('link', { name: 'Agustín Reyes' })).toBeInTheDocument();
        const anterior = filas('Préstamos anteriores')[0];
        expect(within(anterior).getByText('Devuelto el 8 nov 2026')).toBeInTheDocument();
        expect(within(anterior).getByText('Devuelto')).toBeInTheDocument();
    });

    test('L2 la ruta de navegación lleva al género del libro', async () => {
        const { usuario, enrutador } = dibujarSitio('/libros/dune');
        const ruta = screen.getByRole('navigation', { name: 'Ruta de navegación' });
        await usuario.click(await within(ruta).findByRole('link', { name: 'Ciencia ficción' }));
        expect(await screen.findByText('6 libros de Ciencia ficción')).toBeInTheDocument();
        expect(enrutador.state.location.search).toBe('?genero=ciencia-ficcion');
    });

    test('L3 un libro sin préstamos lo dice en las dos secciones', async () => {
        dibujarSitio('/libros/matilda');
        expect(await screen.findByText('Ninguna copia prestada.')).toBeInTheDocument();
        expect(screen.getByText('Este libro no tiene préstamos anteriores.')).toBeInTheDocument();
    });

    test('L4 un libro inexistente muestra el aviso sin consultar la API GraphQL', async () => {
        const peticiones = registrarPeticiones();
        const { usuario } = dibujarSitio('/libros/el-libro-perdido');
        expect(await screen.findByRole('heading', { level: 1, name: 'Libro no encontrado' })).toBeInTheDocument();
        expect(screen.getByText(/No existe el libro «el-libro-perdido»\./)).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument();
        expect(peticiones.filter((peticion) => peticion.includes('graphql'))).toEqual([]);
        await usuario.click(screen.getByRole('link', { name: 'Ver el catálogo' }));
        expect(await screen.findByText(/Mostrando 10 de 12/)).toBeInTheDocument();
    });

    test('L5 si falla la ficha REST no se piden los préstamos; al reintentar llegan los dos', async () => {
        servidor.use(http.get('*/api/libros/:id', () => new HttpResponse(null, { status: 503 }), { once: true }));
        const peticiones = registrarPeticiones();
        const { usuario } = dibujarSitio('/libros/el-hobbit');
        const alerta = await screen.findByRole('alert');
        expect(alerta).toHaveTextContent('Ficha del libro · API REST');
        expect(alerta).toHaveTextContent('(503)');
        expect(peticiones).not.toContain('POST /graphql PrestamosDelLibro');
        await usuario.click(within(alerta).getByRole('button', { name: 'Reintentar' }));
        expect(await screen.findByRole('table', { name: 'Copias prestadas hoy' })).toBeInTheDocument();
        expect(peticiones).toContain('POST /graphql PrestamosDelLibro');
    });

    test('L6 si solo fallan los préstamos, la ficha se ve y los préstamos tienen su propio «Reintentar»', async () => {
        servidor.use(graphql.query('PrestamosDelLibro', () => new HttpResponse(null, { status: 500 }), { once: true }));
        const { usuario } = dibujarSitio('/libros/el-hobbit');
        const alerta = await screen.findByRole('alert');
        expect(alerta).toHaveTextContent('Préstamos · API GraphQL');
        expect(screen.getByText('J. R. R. Tolkien')).toBeInTheDocument();
        await usuario.click(within(alerta).getByRole('button', { name: 'Reintentar' }));
        expect(await screen.findByRole('table', { name: 'Préstamos anteriores' })).toBeInTheDocument();
    });
});
