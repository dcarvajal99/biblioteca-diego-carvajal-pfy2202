// Casos N: navegación. Comprueba qué ruta atiende cada dirección con matchRoutes sobre el mismo
// árbol de rutas que usa la aplicación (src/rutas/rutas.jsx), sin dibujar páginas, y que las
// páginas publicadas coincidan con las rutas y con los datos del servidor simulado.
// Ver pruebas/matriz-de-casos.md.
import { matchRoutes } from 'react-router';
import { LIBROS, USUARIOS } from '../src/mocks/datos.js';
import { LIBROS_PUBLICADOS, PAGINAS_FIJAS, PAGINAS_PUBLICADAS, USUARIOS_PUBLICADOS } from '../src/rutas/paginasPublicadas.js';
import { rutas } from '../src/rutas/rutas.jsx';

function resolver(direccion) {
    const ultima = matchRoutes(rutas, direccion).at(-1);
    return { ruta: ultima.route.index ? '(índice)' : ultima.route.path, parametros: ultima.params };
}

describe('Navegación', () => {
    test('N1 el inicio es el catálogo y /usuarios el listado de usuarios', () => {
        expect(resolver('/').ruta).toBe('(índice)');
        expect(resolver('/usuarios').ruta).toBe('usuarios');
    });

    test('N2 las rutas dinámicas entregan el id del libro o del usuario', () => {
        expect(resolver('/libros/rayuela')).toEqual({ ruta: 'libros/:id', parametros: { id: 'rayuela' } });
        expect(resolver('/usuarios/u-camila-rojas')).toEqual({ ruta: 'usuarios/:id', parametros: { id: 'u-camila-rojas' } });
    });

    test('N3 las direcciones que no existen caen en la página no encontrada', () => {
        expect(resolver('/prestamos').ruta).toBe('*');
        expect(resolver('/libros').ruta).toBe('*');
        expect(resolver('/libros/rayuela/editar').ruta).toBe('*');
    });

    test('N4 todas las páginas cuelgan de la plantilla común', () => {
        ['/', '/usuarios', '/libros/rayuela', '/otra'].forEach((direccion) => {
            expect(matchRoutes(rutas, direccion)[0].route).toBe(rutas[0]);
        });
    });

    test('N5 se publica una página por cada ruta fija, cada libro y cada usuario del servidor simulado', () => {
        PAGINAS_FIJAS.forEach((pagina) => expect(resolver('/' + pagina).ruta).toBe(pagina));
        expect([...LIBROS_PUBLICADOS].sort()).toEqual(LIBROS.map((libro) => libro.id).sort());
        expect([...USUARIOS_PUBLICADOS].sort()).toEqual(USUARIOS.map((usuario) => usuario.id).sort());
        PAGINAS_PUBLICADAS.forEach((pagina) => expect(resolver('/' + pagina).ruta).not.toBe('*'));
    });
});
