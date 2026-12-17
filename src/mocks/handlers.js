// Handlers de MSW: el backend simulado de «Lecturas para Todos», con dos APIs.
//
// REST (catálogo y usuarios):
//   GET /api/generos                       → 200 [{ id, nombre, cantidad }]
//   GET /api/libros?genero=:id&limite=10   → 200 { genero, total, libros: [... con sus copias] }
//                                            400 sin género · 404 si el género no existe
//   GET /api/libros/:id                    → 200 ficha del libro con sus copias · 404 si no existe
//   GET /api/usuarios                      → 200 [{ id, nombre, correo, tipo, prestamosActivos, atrasados,
//                                                    librosPrestados: [{ id, titulo, fechaDevolucion, atrasado }] }]
//
// GraphQL (préstamos y relaciones), en una sola dirección:
//   POST /graphql → PrestatariosDelGenero, PrestamosDelLibro, UsuarioConPrestamos (mocks/esquema.js)
//
// Las rutas empiezan con * porque el sitio vive en una subcarpeta. Cada respuesta espera un
// tiempo realista con delay(): entre 100 y 400 ms en el navegador y 5 ms en las pruebas de Jest.
// El sistema solo lista información: no hay rutas para crear, modificar ni eliminar.
import { delay, graphql, http, HttpResponse } from 'msw';
import { GENEROS, LIBROS, MAXIMO_POR_GENERO, PRESTAMOS, USUARIOS, copiasDe, estadoPrestamo, prestamosActivos } from './datos.js';
import { ejecutar } from './esquema.js';

const conCopias = (libro) => ({ ...libro, copias: copiasDe(libro) });
const noEncontrado = (mensaje) => HttpResponse.json({ mensaje }, { status: 404 });

export const handlers = [
    http.get('*/api/generos', async () => {
        await delay();
        return HttpResponse.json(GENEROS.map((genero) => ({
            ...genero,
            cantidad: LIBROS.filter((libro) => libro.genero === genero.id).length,
        })));
    }),

    http.get('*/api/libros', async ({ request }) => {
        await delay();
        const parametros = new URL(request.url).searchParams;
        const id = parametros.get('genero');
        if (!id) return HttpResponse.json({ mensaje: 'Indica un género: /api/libros?genero=novela' }, { status: 400 });
        const genero = GENEROS.find((item) => item.id === id);
        if (!genero) return noEncontrado('No existe el género «' + id + '».');
        // Como mucho 10 libros por género, aunque se pidan más.
        const limite = Math.min(Number(parametros.get('limite')) || MAXIMO_POR_GENERO, MAXIMO_POR_GENERO);
        const delGenero = LIBROS.filter((libro) => libro.genero === id);
        return HttpResponse.json({ genero, total: delGenero.length, libros: delGenero.slice(0, limite).map(conCopias) });
    }),

    http.get('*/api/libros/:id', async ({ params }) => {
        await delay();
        const libro = LIBROS.find((item) => item.id === params.id);
        if (!libro) return noEncontrado('No existe el libro «' + params.id + '».');
        return HttpResponse.json(conCopias(libro));
    }),

    http.get('*/api/usuarios', async () => {
        await delay();
        return HttpResponse.json(USUARIOS.map((usuario) => {
            const activos = prestamosActivos(PRESTAMOS).filter((prestamo) => prestamo.usuarioId === usuario.id);
            return {
                ...usuario,
                prestamosActivos: activos.length,
                atrasados: activos.filter((prestamo) => estadoPrestamo(prestamo) === 'ATRASADO').length,
                // Los libros que el usuario tiene hoy, para mostrarlos en el listado.
                librosPrestados: activos.map((prestamo) => ({
                    id: prestamo.libroId,
                    titulo: LIBROS.find((libro) => libro.id === prestamo.libroId).titulo,
                    fechaDevolucion: prestamo.fechaDevolucion,
                    atrasado: estadoPrestamo(prestamo) === 'ATRASADO',
                })),
            };
        }));
    }),

    // Cualquier operación GraphQL: el esquema la valida y la resuelve.
    graphql.link('*/graphql').operation(async ({ query, variables }) => {
        await delay();
        return HttpResponse.json(await ejecutar(query, variables));
    }),
];
