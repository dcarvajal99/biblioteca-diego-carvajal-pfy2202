// Casos E: la traducción de los errores de las dos APIs a un solo formato { tipo, message }.
// Ver pruebas/matriz-de-casos.md.
import { CombinedGraphQLErrors, ServerError, ServerParseError } from '@apollo/client/errors';
import { crearError, errorGraphQL, errorRest } from '../src/api/errores.js';

describe('Errores de la API REST (RTK Query)', () => {
    test.each([
        [{ status: 404, data: { mensaje: 'No existe el libro «x».' } }, 'no-encontrado', 'No existe el libro «x».'],
        [{ status: 404, data: undefined }, 'no-encontrado', 'El recurso no existe.'],
        [{ status: 500, data: null }, 'servidor', 'El servidor respondió con un error (500).'],
        [{ status: 400, data: { mensaje: 'Indica un género' } }, 'respuesta', 'Indica un género'],
        [{ status: 403 }, 'respuesta', 'El servidor rechazó la petición (403).'],
        [{ status: 'TIMEOUT_ERROR' }, 'tiempo', 'El servidor no respondió a tiempo.'],
        [{ status: 'PARSING_ERROR', originalStatus: 200 }, 'respuesta', 'El servidor envió datos que no se pueden leer.'],
        [{ status: 'FETCH_ERROR' }, 'red', 'No se pudo conectar con el servidor.'],
    ])('E1 %j es un error de tipo «%s»', (error, tipo, mensaje) => {
        expect(errorRest(error)).toMatchObject({ tipo, message: mensaje });
    });

    test('E2 sin error no hay nada que mostrar', () => {
        expect(errorRest(undefined)).toBeNull();
        expect(errorGraphQL(undefined)).toBeNull();
    });
});

describe('Errores de la API GraphQL (Apollo)', () => {
    const respuesta = (estado) => new Response('', { status: estado });

    test('E3 un error HTTP se distingue por su código', () => {
        expect(errorGraphQL(new ServerError('x', { response: respuesta(500), bodyText: '' }))).toMatchObject({ tipo: 'servidor', estado: 500 });
        expect(errorGraphQL(new ServerError('x', { response: respuesta(404), bodyText: '' }))).toMatchObject({ tipo: 'no-encontrado' });
    });

    test('E4 NOT_FOUND es «no encontrado»; otro error GraphQL es un error de consulta', () => {
        const noExiste = new CombinedGraphQLErrors({ errors: [{ message: 'No existe el usuario «x».', extensions: { code: 'NOT_FOUND' } }] });
        expect(errorGraphQL(noExiste)).toEqual(crearError('no-encontrado', 'No existe el usuario «x».'));
        const otro = new CombinedGraphQLErrors({ errors: [{ message: 'Campo desconocido' }] });
        expect(errorGraphQL(otro)).toMatchObject({ tipo: 'consulta', message: 'Campo desconocido' });
        expect(errorGraphQL(new CombinedGraphQLErrors({ errors: [] }))).toMatchObject({ tipo: 'consulta', message: 'La consulta no se pudo completar.' });
    });

    test('E5 una respuesta ilegible es de «respuesta» y cualquier otra falla es de red', () => {
        const ilegible = new ServerParseError(new Error('JSON'), { response: respuesta(200), bodyText: '<html>' });
        expect(errorGraphQL(ilegible)).toMatchObject({ tipo: 'respuesta' });
        expect(errorGraphQL(new TypeError('Failed to fetch'))).toMatchObject({ tipo: 'red' });
    });
});
