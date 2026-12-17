// Casos U-P: el listado de usuarios y la ficha de cada uno. Ver pruebas/matriz-de-casos.md.
import { screen, within } from '@testing-library/react';
import { graphql, http, HttpResponse } from 'msw';
import { servidor } from './servidor.js';
import { dibujarSitio } from './sitio.jsx';

// El nombre de cada usuario es el primer enlace de su fila (después vienen los libros prestados).
const nombres = () => within(screen.getByRole('table', { name: 'Usuarios de la biblioteca' })).getAllByRole('row').slice(1)
    .map((fila) => within(fila).getAllByRole('link')[0].textContent);

describe('Listado de usuarios', () => {
    test('P1 lista los 12 usuarios junto con los libros que tienen prestados, su devolución y sus atrasos', async () => {
        const { usuario } = dibujarSitio('/usuarios');
        expect(await screen.findByText('12 usuarios')).toBeInTheDocument();
        const agustin = screen.getByRole('row', { name: /Agustín Reyes/ });
        const libros = within(agustin).getByRole('list', { name: 'Libros prestados' });
        expect(within(libros).getAllByRole('link').map((enlace) => enlace.textContent)).toEqual(['Rayuela', 'El nombre del viento']);
        expect(within(libros).getByText('Devuelve el 30 dic 2026')).toBeInTheDocument();
        expect(within(libros).getByText('Atrasado: debía devolverlo el 6 dic 2026')).toBeInTheDocument();
        expect(within(agustin).getByText('1 atrasado')).toBeInTheDocument();

        await usuario.click(within(libros).getByRole('link', { name: 'Rayuela' }));
        expect(await screen.findByRole('heading', { level: 1, name: 'Rayuela' })).toBeInTheDocument();
    });

    test('P1b un usuario sin préstamos vigentes lo dice en el listado', async () => {
        servidor.use(http.get('*/api/usuarios', () => HttpResponse.json([
            { id: 'u-nuevo', nombre: 'Persona Nueva', correo: 'nueva@correo.cl', tipo: 'Comunidad', prestamosActivos: 0, atrasados: 0, librosPrestados: [] },
        ])));
        dibujarSitio('/usuarios');
        expect(await screen.findByText('Sin libros prestados')).toBeInTheDocument();
    });

    test('P2 buscar sin tildes encuentra al usuario y el texto queda en Redux', async () => {
        const { usuario, store } = dibujarSitio('/usuarios');
        await screen.findByText('12 usuarios');
        await usuario.type(screen.getByLabelText('Buscar por nombre o correo'), 'matias');
        expect(screen.getByText('1 de 12 usuarios')).toBeInTheDocument();
        expect(nombres()).toEqual(['Matías González']);
        expect(store.getState().usuarios.busqueda).toBe('matias');
    });

    test('P3 el filtro «Con atrasos» deja a los 4 usuarios con préstamos vencidos', async () => {
        const { usuario } = dibujarSitio('/usuarios');
        await screen.findByText('12 usuarios');
        await usuario.click(screen.getByRole('button', { name: 'Con atrasos 4' }));
        expect(nombres()).toEqual(['Benjamín Soto', 'Agustín Reyes', 'Joaquín Vargas', 'Vicente Morales']);
        await usuario.click(screen.getByRole('button', { name: 'Con préstamos 12' }));
        expect(screen.getByText('12 usuarios')).toBeInTheDocument();
    });

    test('P4 sin coincidencias lo dice y «Limpiar la búsqueda» vuelve a mostrar a todos', async () => {
        const { usuario } = dibujarSitio('/usuarios', { estado: { usuarios: { busqueda: 'zzz', filtro: 'atrasados' } } });
        expect(await screen.findByText('Ningún usuario coincide con la búsqueda.')).toBeInTheDocument();
        await usuario.click(screen.getByRole('button', { name: 'Limpiar la búsqueda' }));
        expect(screen.getByText('12 usuarios')).toBeInTheDocument();
        expect(screen.getByLabelText('Buscar por nombre o correo')).toHaveValue('');
    });

    test('P5 la búsqueda se conserva al abrir un usuario y volver', async () => {
        const { usuario } = dibujarSitio('/usuarios');
        await screen.findByText('12 usuarios');
        await usuario.type(screen.getByLabelText('Buscar por nombre o correo'), 'camila');
        await usuario.click(screen.getByRole('link', { name: 'Camila Rojas' }));
        await screen.findByRole('heading', { level: 1, name: 'Camila Rojas' });
        await usuario.click(within(screen.getByRole('navigation', { name: 'Ruta de navegación' })).getByRole('link', { name: 'Usuarios' }));
        expect(await screen.findByText('1 de 12 usuarios')).toBeInTheDocument();
        expect(screen.getByLabelText('Buscar por nombre o correo')).toHaveValue('camila');
    });

    test('P6 si falla la API REST de usuarios, avisa y se recupera al reintentar', async () => {
        servidor.use(http.get('*/api/usuarios', () => new HttpResponse(null, { status: 500 }), { once: true }));
        const { usuario } = dibujarSitio('/usuarios');
        const alerta = await screen.findByRole('alert');
        expect(alerta).toHaveTextContent('Usuarios · API REST');
        await usuario.click(within(alerta).getByRole('button', { name: 'Reintentar' }));
        expect(await screen.findByText('12 usuarios')).toBeInTheDocument();
    });
});

describe('Ficha de un usuario', () => {
    test('P7 muestra el nombre y cada libro pedido con título, autor, ISBN, fechas y estado', async () => {
        dibujarSitio('/usuarios/u-agustin-reyes');
        expect(await screen.findByRole('heading', { level: 1, name: 'Agustín Reyes' })).toBeInTheDocument();
        expect(screen.getByText('Estudiante · agustin.reyes@correo.cl')).toBeInTheDocument();
        const resumen = screen.getByLabelText('Resumen de préstamos');
        expect(within(resumen).getAllByRole('definition').map((cifra) => cifra.textContent)).toEqual(['2', '1', '1', '3']);
        const filas = within(screen.getByRole('table', { name: 'Libros pedidos por Agustín Reyes' })).getAllByRole('row').slice(1);
        expect(filas).toHaveLength(3);
        expect(within(filas[1]).getByRole('link', { name: 'El nombre del viento' })).toBeInTheDocument();
        expect(within(filas[1]).getByText('Patrick Rothfuss')).toBeInTheDocument();
        expect(within(filas[1]).getByText('ISBN 978-956-00-0254-9')).toBeInTheDocument();
        expect(within(filas[1]).getByText('15 nov 2026')).toBeInTheDocument();
        expect(within(filas[1]).getByText('6 dic 2026')).toBeInTheDocument();
        expect(within(filas[1]).getByText('Atrasado')).toBeInTheDocument();
    });

    test('P8 un usuario inexistente (NOT_FOUND) muestra el aviso y lleva al listado', async () => {
        const { usuario } = dibujarSitio('/usuarios/u-nadie');
        expect(await screen.findByRole('heading', { level: 1, name: 'Usuario no encontrado' })).toBeInTheDocument();
        expect(screen.getByText(/No existe el usuario «u-nadie»\./)).toBeInTheDocument();
        await usuario.click(screen.getByRole('link', { name: 'Ver los usuarios' }));
        expect(await screen.findByText('12 usuarios')).toBeInTheDocument();
    });

    test('P9 si falla la API GraphQL, avisa y se recupera al reintentar', async () => {
        servidor.use(graphql.query('UsuarioConPrestamos', () => HttpResponse.error(), { once: true }));
        const { usuario } = dibujarSitio('/usuarios/u-camila-rojas');
        const alerta = await screen.findByRole('alert');
        expect(alerta).toHaveTextContent('Usuario · API GraphQL');
        await usuario.click(within(alerta).getByRole('button', { name: 'Reintentar' }));
        expect(await screen.findByRole('heading', { level: 1, name: 'Camila Rojas' })).toBeInTheDocument();
    });

    test('P10 un usuario sin préstamos lo dice', async () => {
        servidor.use(graphql.query('UsuarioConPrestamos', () => HttpResponse.json({ data: { usuario: {
            __typename: 'Usuario', id: 'u-nuevo', nombre: 'Persona Nueva', correo: 'nueva@correo.cl', tipo: 'Comunidad', prestamos: [],
        } } })));
        dibujarSitio('/usuarios/u-nuevo');
        expect(await screen.findByText('Este usuario todavía no ha pedido libros.')).toBeInTheDocument();
    });
});
