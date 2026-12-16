// Casos U: reglas puras de la interfaz (orden, filtros y formato). Ver pruebas/matriz-de-casos.md.
import { contar, contarPorFiltro, formatoFecha, librosVisibles, normalizar, usuariosVisibles } from '../src/utilidades/biblioteca.js';

const libro = (titulo, autor, disponibles) => ({ id: titulo, titulo, autor, copias: { disponibles } });
const LIBROS = [libro('Rayuela', 'Julio Cortázar', 0), libro('El túnel', 'Ernesto Sabato', 1), libro('Ética', 'Baruch Spinoza', 3), libro('Altazor', 'Vicente Huidobro', 1)];

const usuario = (nombre, correo, prestamosActivos, atrasados) => ({ id: nombre, nombre, correo, prestamosActivos, atrasados });
const USUARIOS = [usuario('Matías González', 'matias@correo.cl', 2, 0), usuario('Camila Rojas', 'camila@correo.cl', 0, 0), usuario('Agustín Reyes', 'agus@correo.cl', 2, 1)];

describe('Catálogo', () => {
    test('U1 ordena por título sin importar tildes ni mayúsculas, y no modifica la lista original', () => {
        const original = [...LIBROS];
        expect(librosVisibles(LIBROS, { orden: 'titulo', soloDisponibles: false }).map((item) => item.titulo)).toEqual(['Altazor', 'El túnel', 'Ética', 'Rayuela']);
        expect(LIBROS).toEqual(original);
    });

    test('U2 ordena por autor y por más copias disponibles (con el título como desempate)', () => {
        expect(librosVisibles(LIBROS, { orden: 'autor', soloDisponibles: false }).map((item) => item.autor)).toEqual(['Baruch Spinoza', 'Ernesto Sabato', 'Julio Cortázar', 'Vicente Huidobro']);
        expect(librosVisibles(LIBROS, { orden: 'disponibles', soloDisponibles: false }).map((item) => item.titulo)).toEqual(['Ética', 'Altazor', 'El túnel', 'Rayuela']);
    });

    test('U3 «solo disponibles» deja fuera los libros sin copias disponibles', () => {
        expect(librosVisibles(LIBROS, { orden: 'titulo', soloDisponibles: true }).map((item) => item.titulo)).toEqual(['Altazor', 'El túnel', 'Ética']);
    });
});

describe('Usuarios', () => {
    test('U4 la búsqueda ignora tildes, mayúsculas y espacios, y busca también en el correo', () => {
        expect(normalizar('  MATÍAS ')).toBe('matias');
        expect(usuariosVisibles(USUARIOS, { busqueda: 'matias', filtro: 'todos' }).map((item) => item.nombre)).toEqual(['Matías González']);
        expect(usuariosVisibles(USUARIOS, { busqueda: 'agus@', filtro: 'todos' }).map((item) => item.nombre)).toEqual(['Agustín Reyes']);
        expect(usuariosVisibles(USUARIOS, { busqueda: '', filtro: 'todos' })).toHaveLength(3);
    });

    test('U5 los filtros dejan a quienes tienen préstamos o atrasos, y se combinan con la búsqueda', () => {
        expect(usuariosVisibles(USUARIOS, { busqueda: '', filtro: 'con-prestamos' })).toHaveLength(2);
        expect(usuariosVisibles(USUARIOS, { busqueda: '', filtro: 'atrasados' }).map((item) => item.nombre)).toEqual(['Agustín Reyes']);
        expect(usuariosVisibles(USUARIOS, { busqueda: 'camila', filtro: 'con-prestamos' })).toEqual([]);
        expect(contarPorFiltro(USUARIOS)).toEqual({ todos: 3, 'con-prestamos': 2, atrasados: 1 });
    });
});

describe('Formato', () => {
    test('U6 las fechas se muestran en español, sin correrse por la zona horaria', () => {
        expect(formatoFecha('2026-12-02')).toBe('2 dic 2026');
        expect(formatoFecha('2027-01-01')).toBe('1 ene 2027');
    });

    test('U7 singular y plural', () => {
        expect(contar(1, 'libro', 'libros')).toBe('1 libro');
        expect(contar(0, 'libro', 'libros')).toBe('0 libros');
    });
});
