// API REST de la biblioteca con RTK Query (Redux Toolkit). Cada endpoint genera su hook
// (useGenerosQuery, useLibrosDelGeneroQuery...) y sus respuestas se guardan en el store de Redux:
// dos componentes que piden lo mismo comparten una sola petición, y volver a una página ya vista
// no repite la consulta mientras la respuesta esté vigente.
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { servidorDisponible, urlApi } from './servidor.js';

export const TIEMPO_MAXIMO = 8000;

// Antes de cada petición espera al servidor simulado; si no pudo iniciar, es una falla de red.
async function consultaBase(argumentos, api, extra) {
    try {
        await servidorDisponible();
    } catch {
        return { error: { status: 'FETCH_ERROR', error: 'No se pudo iniciar el servidor simulado.' } };
    }
    return fetchBaseQuery({ baseUrl: urlApi(), timeout: TIEMPO_MAXIMO })(argumentos, api, extra);
}

export const bibliotecaApi = createApi({
    reducerPath: 'bibliotecaApi',
    baseQuery: consultaBase,
    endpoints: (construir) => ({
        generos: construir.query({ query: () => 'generos' }),
        // Como mucho 10 libros por género: el servidor también lo respeta.
        librosDelGenero: construir.query({ query: (genero) => `libros?genero=${encodeURIComponent(genero)}&limite=10` }),
        libro: construir.query({ query: (id) => `libros/${encodeURIComponent(id)}` }),
        usuarios: construir.query({ query: () => 'usuarios' }),
    }),
});

export const { useGenerosQuery, useLibrosDelGeneroQuery, useLibroQuery, useUsuariosQuery } = bibliotecaApi;
