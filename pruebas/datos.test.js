// Casos B: los datos del backend simulado. Comprueba que sean consistentes, porque toda la
// aplicación y las pruebas dependen de ellos. Ver pruebas/matriz-de-casos.md.
import { GENEROS, LIBROS, MAXIMO_POR_GENERO, PRESTAMOS, USUARIOS, copiasDe, estadoPrestamo } from '../src/mocks/datos.js';

function isbnValido(isbn) {
    const digitos = isbn.replace(/-/g, '');
    const suma = [...digitos].reduce((total, digito, i) => total + Number(digito) * (i % 2 === 0 ? 1 : 3), 0);
    return digitos.length === 13 && suma % 10 === 0;
}

describe('Datos de la biblioteca', () => {
    test('B1 cada libro tiene título, autor, ISBN-13 válido y único, y un género que existe', () => {
        LIBROS.forEach((libro) => {
            expect(libro.titulo && libro.autor).toBeTruthy();
            expect(isbnValido(libro.isbn)).toBe(true);
            expect(GENEROS.map((genero) => genero.id)).toContain(libro.genero);
        });
        expect(new Set(LIBROS.map((libro) => libro.isbn)).size).toBe(LIBROS.length);
    });

    test('B2 un género tiene más libros que el máximo, para ver el tope de 10', () => {
        const porGenero = GENEROS.map((genero) => LIBROS.filter((libro) => libro.genero === genero.id).length);
        expect(Math.max(...porGenero)).toBeGreaterThan(MAXIMO_POR_GENERO);
    });

    test('B3 cada préstamo apunta a un libro y un usuario que existen, y vence después de prestarse', () => {
        PRESTAMOS.forEach((prestamo) => {
            expect(LIBROS.some((libro) => libro.id === prestamo.libroId)).toBe(true);
            expect(USUARIOS.some((usuario) => usuario.id === prestamo.usuarioId)).toBe(true);
            expect(prestamo.fechaDevolucion > prestamo.fechaPrestamo).toBe(true);
        });
    });

    test('B4 ningún libro tiene más copias prestadas que las que existen', () => {
        LIBROS.forEach((libro) => {
            const { total, prestadas, disponibles } = copiasDe(libro);
            expect(prestadas + disponibles).toBe(total);
            expect(disponibles).toBeGreaterThanOrEqual(0);
        });
        expect(copiasDe(LIBROS.find((libro) => libro.id === 'rayuela'))).toEqual({ total: 3, prestadas: 3, disponibles: 0 });
    });

    test('B5 el estado de un préstamo: devuelto, atrasado si venció o activo (el mismo día aún no vence)', () => {
        expect(estadoPrestamo({ devueltoEl: '2026-10-20', fechaDevolucion: '2026-10-22' })).toBe('DEVUELTO');
        expect(estadoPrestamo({ devueltoEl: null, fechaDevolucion: '2026-12-15' })).toBe('ATRASADO');
        expect(estadoPrestamo({ devueltoEl: null, fechaDevolucion: '2026-12-16' })).toBe('ACTIVO');
        expect(estadoPrestamo({ devueltoEl: null, fechaDevolucion: '2026-12-15' }, '2026-12-01')).toBe('ACTIVO');
    });
});
