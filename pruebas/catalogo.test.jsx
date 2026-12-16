// Casos C: el catálogo por género con React Testing Library: la página completa, con el store de
// Redux, Apollo y las APIs respondidas por MSW. Ver pruebas/matriz-de-casos.md.
import { screen, within } from '@testing-library/react';
import { graphql, http, HttpResponse } from 'msw';
import { registrarPeticiones, servidor } from './servidor.js';
import { dibujarSitio } from './sitio.jsx';

const tarjeta = (titulo) => screen.getByRole('article', { name: titulo });
const titulos = () => screen.getAllByRole('heading', { level: 2 }).map((titulo) => titulo.textContent);

describe('Catálogo por género', () => {
    test('C1 parte en Novela y muestra 10 de sus 12 libros, avisando el máximo por género', async () => {
        dibujarSitio('/');
        expect(await screen.findByText('Mostrando 10 de 12 libros de Novela (se muestran hasta 10 por género)')).toBeInTheDocument();
        expect(screen.getAllByRole('article')).toHaveLength(10);
        expect(screen.getByRole('button', { name: 'Novela 12' })).toHaveAttribute('aria-pressed', 'true');
    });

    test('C2 cada libro muestra título, autor, ISBN, copias prestadas y disponibles y quién las tiene', async () => {
        dibujarSitio('/');
        await screen.findByText(/Mostrando 10 de 12/);
        const cien = within(tarjeta('Cien años de soledad'));
        expect(cien.getByText('Gabriel García Márquez · 1967')).toBeInTheDocument();
        expect(cien.getByText('978-956-00-0100-9')).toBeInTheDocument();
        expect(cien.getByText('3 prestadas')).toBeInTheDocument();
        expect(cien.getByText('2 disponibles')).toBeInTheDocument();
        const prestatarios = await cien.findByRole('list', { name: 'Usuarios con copias prestadas' });
        expect(within(prestatarios).getAllByRole('link').map((enlace) => enlace.textContent)).toEqual(['Tomás Silva', 'Matías González', 'Camila Rojas']);
        expect(within(prestatarios).getByText('devuelve el 23 dic 2026')).toBeInTheDocument();
    });

    test('C3 un préstamo vencido se marca como atrasado y un libro sin préstamos lo dice', async () => {
        dibujarSitio('/');
        await screen.findByText(/Mostrando 10 de 12/);
        expect(await within(tarjeta('El túnel')).findByText('Atrasado')).toBeInTheDocument();
        expect(within(tarjeta('Hijo de ladrón')).getByText('Ninguna copia prestada.')).toBeInTheDocument();
    });

    test('C4 elegir un género cambia la URL, la lista y la cantidad', async () => {
        const { usuario, enrutador } = dibujarSitio('/');
        await screen.findByText(/Mostrando 10 de 12/);
        await usuario.click(screen.getByRole('button', { name: 'Fantasía 5' }));
        expect(await screen.findByText('5 libros de Fantasía')).toBeInTheDocument();
        expect(enrutador.state.location.search).toBe('?genero=fantasia');
        expect(titulos()).toEqual(['El hobbit', 'El nombre del viento', 'La historia interminable', 'Las crónicas de Narnia', 'Un mago de Terramar']);
    });

    test('C5 el orden y «solo disponibles» se guardan en Redux y cambian la lista', async () => {
        const { usuario, store } = dibujarSitio('/?genero=ciencia-ficcion');
        await screen.findByText('6 libros de Ciencia ficción');
        await usuario.selectOptions(screen.getByLabelText('Ordenar por'), 'autor');
        expect(store.getState().catalogo.orden).toBe('autor');
        expect(titulos()[0]).toBe('Un mundo feliz');
        await usuario.click(screen.getByLabelText('Solo libros con copias disponibles'));
        expect(store.getState().catalogo.soloDisponibles).toBe(true);
        expect(screen.getByText('4 libros de Ciencia ficción con copias disponibles')).toBeInTheDocument();
        expect(titulos()).not.toContain('Dune');
    });

    test('C6 el estado de Redux se respeta al abrir el catálogo (orden por disponibles)', async () => {
        dibujarSitio('/?genero=infantil', { estado: { catalogo: { orden: 'disponibles', soloDisponibles: false } } });
        await screen.findByText('4 libros de Infantil');
        expect(titulos().slice(0, 2)).toEqual(['El principito', 'Papelucho']);
        expect(screen.getByLabelText('Ordenar por')).toHaveValue('disponibles');
    });

    test('C7 si ningún libro tiene copias disponibles, lo explica', async () => {
        servidor.use(http.get('*/api/libros', () => HttpResponse.json({
            genero: { id: 'poesia', nombre: 'Poesía' }, total: 1,
            libros: [{ id: 'altazor', titulo: 'Altazor', autor: 'Vicente Huidobro', anio: 1931, isbn: '978-956-00-0303-4', copias: { total: 1, prestadas: 1, disponibles: 0 } }],
        })));
        dibujarSitio('/?genero=poesia', { estado: { catalogo: { orden: 'titulo', soloDisponibles: true } } });
        expect(await screen.findByText('Ningún libro de este género tiene copias disponibles hoy.')).toBeInTheDocument();
    });

    test('C8 un género que no existe muestra el aviso sin consultar los préstamos por GraphQL', async () => {
        const peticiones = registrarPeticiones();
        const { usuario } = dibujarSitio('/?genero=terror');
        expect(await screen.findByText(/No existe el género «terror»\./)).toBeInTheDocument();
        expect(peticiones).not.toContainEqual(expect.stringContaining('graphql'));
        await usuario.click(screen.getByRole('link', { name: 'Ver el catálogo' }));
        expect(await screen.findByText(/Mostrando 10 de 12/)).toBeInTheDocument();
    });

    test('C9 si falla la API REST de libros, avisa el 500 y «Reintentar» recupera el listado', async () => {
        servidor.use(http.get('*/api/libros', () => new HttpResponse(null, { status: 500 }), { once: true }));
        const { usuario } = dibujarSitio('/');
        const alerta = await screen.findByRole('alert');
        expect(alerta).toHaveTextContent('Libros · API REST');
        expect(alerta).toHaveTextContent('(500)');
        await usuario.click(within(alerta).getByRole('button', { name: 'Reintentar' }));
        expect(await screen.findByText(/Mostrando 10 de 12/)).toBeInTheDocument();
    });

    test('C10 si falla la API GraphQL, los libros se ven igual y los préstamos se recuperan con su «Reintentar»', async () => {
        servidor.use(graphql.query('PrestatariosDelGenero', () => HttpResponse.json({ errors: [{ message: 'Base de préstamos caída' }] }), { once: true }));
        const { usuario } = dibujarSitio('/');
        const alerta = await screen.findByRole('alert');
        expect(alerta).toHaveTextContent('Préstamos · API GraphQL');
        expect(screen.getAllByRole('article')).toHaveLength(10);
        expect(within(tarjeta('Cien años de soledad')).getByText('No se pudieron consultar los préstamos.')).toBeInTheDocument();
        await usuario.click(within(alerta).getByRole('button', { name: 'Reintentar' }));
        expect(await within(tarjeta('Cien años de soledad')).findByRole('link', { name: 'Tomás Silva' })).toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    test('C11 si falla la lista de géneros, avisa y se recupera al reintentar', async () => {
        servidor.use(http.get('*/api/generos', () => HttpResponse.error(), { once: true }));
        const { usuario } = dibujarSitio('/');
        const alerta = await screen.findByRole('alert');
        expect(alerta).toHaveTextContent('Sin conexión con el servidor');
        await usuario.click(within(alerta).getByRole('button', { name: 'Reintentar' }));
        expect(await screen.findByRole('button', { name: 'Poesía 4' })).toBeInTheDocument();
    });
});
