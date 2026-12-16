// Catálogo por género (página de inicio). Junta las dos APIs:
//   - REST (RTK Query): los géneros y los libros del género elegido, como mucho 10, con sus copias.
//   - GraphQL (Apollo): quién tiene hoy cada copia prestada de esos libros.
// El género va en la URL (?genero=fantasia); el orden y «solo disponibles» viven en Redux. La
// consulta GraphQL se hace recién cuando la API REST confirma que el género existe.
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router';
import EncabezadoPagina from '../componentes/EncabezadoPagina.jsx';
import FiltrosCatalogo from '../componentes/FiltrosCatalogo.jsx';
import MensajeError from '../componentes/MensajeError.jsx';
import RecursoNoEncontrado from '../componentes/RecursoNoEncontrado.jsx';
import TarjetaLibro from '../componentes/TarjetaLibro.jsx';
import { useGenerosQuery, useLibrosDelGeneroQuery } from '../api/biblioteca.js';
import { errorRest } from '../api/errores.js';
import { PRESTATARIOS_DEL_GENERO } from '../graphql/operaciones.js';
import { useConsultaGraphQL } from '../hooks/useConsultaGraphQL.js';
import { useTituloPagina } from '../hooks/useTituloPagina.js';
import { seleccionarCatalogo } from '../store/catalogoSlice.js';
import { contar, librosVisibles } from '../utilidades/biblioteca.js';
import { LINEA_ESTADO } from '../utilidades/estilos.js';

const GENERO_INICIAL = 'novela';

function lineaDeEstado(respuesta, visibles, soloDisponibles) {
    const nombre = respuesta.genero.nombre;
    if (soloDisponibles) return `${contar(visibles, 'libro', 'libros')} de ${nombre} con copias disponibles`;
    if (respuesta.total > respuesta.libros.length) {
        return `Mostrando ${respuesta.libros.length} de ${respuesta.total} libros de ${nombre} (se muestran hasta 10 por género)`;
    }
    return `${contar(respuesta.total, 'libro', 'libros')} de ${nombre}`;
}

function Catalogo() {
    useTituloPagina('Catálogo');
    const [parametros, setParametros] = useSearchParams();
    const genero = parametros.get('genero') ?? GENERO_INICIAL;
    const filtros = useSelector(seleccionarCatalogo);

    const generos = useGenerosQuery();
    const libros = useLibrosDelGeneroQuery(genero);
    const prestamos = useConsultaGraphQL(PRESTATARIOS_DEL_GENERO, { genero }, { omitir: !libros.data });

    const errorGeneros = errorRest(generos.error);
    const errorLibros = errorRest(libros.error);
    const generoInexistente = errorLibros?.tipo === 'no-encontrado';

    // Préstamos vigentes de cada libro, por id (undefined mientras llegan, null si falló GraphQL).
    const prestamosPorLibro = new Map(prestamos.datos?.librosDelGenero.map((libro) => [libro.id, libro.prestamosActivos]));
    const prestamosDe = (id) => (prestamos.error ? null : prestamos.datos ? prestamosPorLibro.get(id) : undefined);

    const lista = libros.data ? librosVisibles(libros.data.libros, filtros) : [];

    return (
        <>
            <EncabezadoPagina titulo="Catálogo" texto="Libros por género, con sus copias y quién tiene hoy cada copia prestada." />
            {errorGeneros && <MensajeError fuente="Géneros · API REST" error={errorGeneros} onReintentar={generos.refetch} />}
            {generos.data && (
                <FiltrosCatalogo generos={generos.data} genero={genero} onElegirGenero={(id) => setParametros({ genero: id })} />
            )}

            {generoInexistente && (
                <RecursoNoEncontrado mensaje={errorLibros.message} ruta="/" textoRuta="Ver el catálogo" />
            )}
            {errorLibros && !generoInexistente && (
                <MensajeError fuente="Libros · API REST" error={errorLibros} onReintentar={libros.refetch} />
            )}
            {prestamos.error && (
                <MensajeError fuente="Préstamos · API GraphQL" error={prestamos.error} onReintentar={prestamos.recargar} />
            )}

            {libros.isFetching && !libros.data && <p className={LINEA_ESTADO} role="status">Cargando libros…</p>}
            {libros.data && (
                <>
                    <p className={LINEA_ESTADO} role="status">{lineaDeEstado(libros.data, lista.length, filtros.soloDisponibles)}</p>
                    {lista.length === 0 ? (
                        <p className="rounded-lg border border-borde bg-blanco p-5">Ningún libro de este género tiene copias disponibles hoy.</p>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {lista.map((libro) => <TarjetaLibro key={libro.id} libro={libro} prestamos={prestamosDe(libro.id)} />)}
                        </div>
                    )}
                </>
            )}
        </>
    );
}

export default Catalogo;
