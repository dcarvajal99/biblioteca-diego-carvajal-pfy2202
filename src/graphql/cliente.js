// Cliente de Apollo para la API GraphQL. Antes de cada petición espera al servidor simulado,
// igual que las consultas REST. La caché de Apollo (InMemoryCache) guarda cada libro, usuario y
// préstamo por su tipo e id: una consulta ya respondida no se repite al volver a la página.
import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';
import { servidorDisponible, urlGraphQL } from '../api/servidor.js';

export function crearClienteGraphQL(uri = urlGraphQL()) {
    return new ApolloClient({
        link: new HttpLink({ uri, fetch: async (url, opciones) => {
            await servidorDisponible();
            return fetch(url, opciones);
        } }),
        cache: new InMemoryCache(),
    });
}
