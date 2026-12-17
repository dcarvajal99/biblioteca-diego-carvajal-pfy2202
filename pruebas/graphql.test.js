// Casos G: la API GraphQL simulada, consultada con fetch contra el servidor MSW de Node, y el
// cliente de Apollo contra ella. Ver pruebas/matriz-de-casos.md.
import { crearClienteGraphQL } from '../src/graphql/cliente.js';
import { PRESTAMOS_DEL_LIBRO, PRESTATARIOS_DEL_GENERO, USUARIO_CON_PRESTAMOS } from '../src/graphql/operaciones.js';
import { url } from './servidor.js';

async function consultar(query, variables) {
    const respuesta = await fetch(url('graphql'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }),
    });
    return respuesta.json();
}

describe('API GraphQL de préstamos', () => {
    test('G1 librosDelGenero entrega como mucho 10 libros, con quién tiene cada copia prestada', async () => {
        const { data } = await consultar('{ librosDelGenero(genero: "novela", limite: 20) { id prestamosActivos { usuario { nombre } } } }');
        expect(data.librosDelGenero).toHaveLength(10);
        expect(data.librosDelGenero[0].prestamosActivos.map((prestamo) => prestamo.usuario.nombre)).toEqual(['Tomás Silva', 'Matías González', 'Camila Rojas']);
    });

    test('G2 un libro trae sus copias y todos sus préstamos, del más reciente al más antiguo, con su estado', async () => {
        const { data } = await consultar('{ libro(id: "rayuela") { copias { prestadas disponibles } prestamos { fechaPrestamo estado devueltoEl } } }');
        expect(data.libro.copias).toEqual({ prestadas: 3, disponibles: 0 });
        expect(data.libro.prestamos.map((prestamo) => prestamo.estado)).toEqual(['ACTIVO', 'ACTIVO', 'ACTIVO', 'DEVUELTO']);
        expect(data.libro.prestamos.at(-1).devueltoEl).toBe('2026-11-08');
    });

    test('G3 un usuario trae sus préstamos con título, autor e ISBN de cada libro', async () => {
        const { data } = await consultar('{ usuario(id: "u-agustin-reyes") { nombre prestamosActivos { id } prestamos { estado libro { titulo autor isbn } } } }');
        expect(data.usuario.nombre).toBe('Agustín Reyes');
        expect(data.usuario.prestamosActivos).toHaveLength(2);
        expect(data.usuario.prestamos[1]).toEqual({ estado: 'ATRASADO', libro: { titulo: 'El nombre del viento', autor: 'Patrick Rothfuss', isbn: '978-956-00-0254-9' } });
    });

    test('G4 un préstamo lleva a su libro y a su usuario', async () => {
        const { data } = await consultar('{ libro(id: "el-tunel") { prestamosActivos { libro { titulo } usuario { nombre prestamos { id } } } } }');
        expect(data.libro.prestamosActivos[0]).toEqual({ libro: { titulo: 'El túnel' }, usuario: { nombre: 'Benjamín Soto', prestamos: [{ id: 'p20' }, { id: 'p07' }] } });
    });

    test('G5 un libro, usuario o género inexistente es un error con el código NOT_FOUND', async () => {
        for (const consulta of ['{ libro(id: "x") { id } }', '{ usuario(id: "x") { id } }', '{ librosDelGenero(genero: "x") { id } }']) {
            const { errors } = await consultar(consulta);
            expect(errors[0].extensions.code).toBe('NOT_FOUND');
        }
    });

    test('G6 una consulta mal escrita la rechaza el esquema', async () => {
        const { errors, data } = await consultar('{ libro(id: "rayuela") { editorial } }');
        expect(data).toBeUndefined();
        expect(errors[0].message).toMatch(/editorial/);
    });

    test('G7 REST y GraphQL entregan las mismas copias de cada libro (los dos leen los mismos datos)', async () => {
        const generos = await (await fetch(url('api/generos'))).json();
        for (const genero of generos) {
            const rest = await (await fetch(url('api/libros?genero=' + genero.id))).json();
            const { data } = await consultar(`{ librosDelGenero(genero: "${genero.id}") { id copias { total prestadas disponibles } prestamosActivos { id } } }`);
            expect(data.librosDelGenero.map((libro) => [libro.id, libro.copias])).toEqual(rest.libros.map((libro) => [libro.id, libro.copias]));
            data.librosDelGenero.forEach((libro) => expect(libro.prestamosActivos).toHaveLength(libro.copias.prestadas));
        }
    });

    test('G8 las consultas de la aplicación son válidas y Apollo las resuelve', async () => {
        const cliente = crearClienteGraphQL();
        const genero = await cliente.query({ query: PRESTATARIOS_DEL_GENERO, variables: { genero: 'fantasia' } });
        expect(genero.data.librosDelGenero).toHaveLength(5);
        const libro = await cliente.query({ query: PRESTAMOS_DEL_LIBRO, variables: { id: 'el-hobbit' } });
        expect(libro.data.libro.prestamos).toHaveLength(2);
        const usuario = await cliente.query({ query: USUARIO_CON_PRESTAMOS, variables: { id: 'u-camila-rojas' } });
        expect(usuario.data.usuario.prestamos).toHaveLength(4);
    });
});
