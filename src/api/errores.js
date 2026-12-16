// Un solo formato de error para las dos APIs: { tipo, message, estado }. MensajeError lo explica
// con palabras claras según el tipo:
//   'red' | 'tiempo' | 'no-encontrado' | 'servidor' | 'respuesta' | 'consulta'
// RTK Query (REST) entrega { status, data } o un estado especial ('FETCH_ERROR'...); Apollo
// (GraphQL) entrega sus propias clases de error. Aquí ambas se traducen igual.
import { CombinedGraphQLErrors, ServerError, ServerParseError } from '@apollo/client/errors';

export function crearError(tipo, message, estado = null) {
    return { tipo, message, estado };
}

function porEstadoHttp(estado, mensaje) {
    if (estado === 404) return crearError('no-encontrado', mensaje ?? 'El recurso no existe.', 404);
    if (estado >= 500) return crearError('servidor', 'El servidor respondió con un error (' + estado + ').', estado);
    return crearError('respuesta', mensaje ?? 'El servidor rechazó la petición (' + estado + ').', estado);
}

// Error de una consulta REST hecha con RTK Query.
export function errorRest(error) {
    if (!error) return null;
    if (typeof error.status === 'number') return porEstadoHttp(error.status, error.data?.mensaje);
    if (error.status === 'TIMEOUT_ERROR') return crearError('tiempo', 'El servidor no respondió a tiempo.');
    if (error.status === 'PARSING_ERROR') return crearError('respuesta', 'El servidor envió datos que no se pueden leer.', error.originalStatus);
    return crearError('red', 'No se pudo conectar con el servidor.');
}

// Error de una consulta GraphQL hecha con Apollo Client.
export function errorGraphQL(error) {
    if (!error) return null;
    if (ServerError.is(error)) return porEstadoHttp(error.statusCode);
    if (ServerParseError.is(error)) return crearError('respuesta', 'El servidor envió datos que no se pueden leer.');
    if (CombinedGraphQLErrors.is(error)) {
        const [primero] = error.errors;
        const tipo = primero?.extensions?.code === 'NOT_FOUND' ? 'no-encontrado' : 'consulta';
        return crearError(tipo, primero?.message ?? 'La consulta no se pudo completar.');
    }
    return crearError('red', 'No se pudo conectar con el servidor.');
}
