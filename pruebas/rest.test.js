// Casos R: la API REST simulada, llamada con fetch contra el servidor MSW de Node.
// Ver pruebas/matriz-de-casos.md.
import { url } from './servidor.js';

const pedir = async (ruta) => {
    const respuesta = await fetch(url('api/' + ruta));
    return { estado: respuesta.status, cuerpo: await respuesta.json() };
};

describe('API REST de la biblioteca', () => {
    test('R1 GET /api/generos lista los 7 géneros con cuántos libros tiene cada uno', async () => {
        const { estado, cuerpo } = await pedir('generos');
        expect(estado).toBe(200);
        expect(cuerpo).toHaveLength(7);
        expect(cuerpo[0]).toEqual({ id: 'novela', nombre: 'Novela', cantidad: 12 });
    });

    test('R2 GET /api/libros?genero= entrega como mucho 10 libros, aunque se pidan más, y el total del género', async () => {
        const { cuerpo } = await pedir('libros?genero=novela&limite=50');
        expect(cuerpo.genero).toEqual({ id: 'novela', nombre: 'Novela' });
        expect(cuerpo.total).toBe(12);
        expect(cuerpo.libros).toHaveLength(10);
        const sinLimite = await pedir('libros?genero=novela');
        expect(sinLimite.cuerpo.libros).toHaveLength(10);
        const conMenos = await pedir('libros?genero=novela&limite=3');
        expect(conMenos.cuerpo.libros).toHaveLength(3);
    });

    test('R3 cada libro trae título, autor, ISBN y sus copias prestadas y disponibles', async () => {
        const { cuerpo } = await pedir('libros?genero=novela');
        expect(cuerpo.libros[0]).toEqual(expect.objectContaining({
            titulo: 'Cien años de soledad', autor: 'Gabriel García Márquez', isbn: '978-956-00-0100-9',
            copias: { total: 5, prestadas: 3, disponibles: 2 },
        }));
    });

    test('R4 sin género responde 400 y con un género inexistente 404, ambos con un mensaje', async () => {
        expect(await pedir('libros')).toEqual({ estado: 400, cuerpo: { mensaje: expect.stringContaining('Indica un género') } });
        expect(await pedir('libros?genero=terror')).toEqual({ estado: 404, cuerpo: { mensaje: 'No existe el género «terror».' } });
    });

    test('R5 GET /api/libros/:id entrega la ficha con sus copias, o 404 si no existe', async () => {
        const { estado, cuerpo } = await pedir('libros/rayuela');
        expect(estado).toBe(200);
        expect(cuerpo).toMatchObject({ titulo: 'Rayuela', genero: 'novela', copias: { disponibles: 0 } });
        expect(await pedir('libros/no-existe')).toEqual({ estado: 404, cuerpo: { mensaje: 'No existe el libro «no-existe».' } });
    });

    test('R6 GET /api/usuarios entrega cada usuario con los libros que tiene prestados y sus atrasos', async () => {
        const { cuerpo } = await pedir('usuarios');
        expect(cuerpo).toHaveLength(12);
        expect(cuerpo.find((usuario) => usuario.id === 'u-agustin-reyes')).toMatchObject({
            nombre: 'Agustín Reyes', prestamosActivos: 2, atrasados: 1,
            librosPrestados: [
                { id: 'rayuela', titulo: 'Rayuela', fechaDevolucion: '2026-12-30', atrasado: false },
                { id: 'el-nombre-del-viento', titulo: 'El nombre del viento', fechaDevolucion: '2026-12-06', atrasado: true },
            ],
        });
        expect(cuerpo.find((usuario) => usuario.id === 'u-martina-fuentes')).toMatchObject({ prestamosActivos: 2, atrasados: 0 });
    });
});
