// Consulta GraphQL con useQuery de Apollo, devuelta con la misma forma para todas las páginas:
// { datos, cargando, error, recargar }. Con `omitir` no consulta nada (por ejemplo, hasta que la
// API REST confirme que el libro existe).
import { useQuery } from '@apollo/client/react';
import { errorGraphQL } from '../api/errores.js';

export function useConsultaGraphQL(consulta, variables, { omitir = false } = {}) {
    const { data, loading, error, refetch } = useQuery(consulta, { variables, skip: omitir });
    return {
        datos: data ?? null,
        cargando: loading,
        error: errorGraphQL(error),
        // Vuelve a pedir al servidor; el error, si lo hay, queda en `error`.
        recargar: () => refetch().catch(() => {}),
    };
}
