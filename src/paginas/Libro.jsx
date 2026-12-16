// Ficha de un libro: la ruta dinámica /libros/:id. Junta dos APIs:
//   - REST, GET /api/libros/:id: título, autor, ISBN, año, género y copias. 404 si no existe.
//   - GraphQL, PrestamosDelLibro: los préstamos vigentes y el historial, con cada usuario.
// La consulta GraphQL se hace recién cuando la ficha REST confirma que el libro existe: un enlace
// a un libro inexistente muestra el aviso sin pedir nada más.
import { Link, useParams } from 'react-router';
import CopiasLibro from '../componentes/CopiasLibro.jsx';
import EncabezadoPagina from '../componentes/EncabezadoPagina.jsx';
import MensajeError from '../componentes/MensajeError.jsx';
import RecursoNoEncontrado from '../componentes/RecursoNoEncontrado.jsx';
import TablaPrestamos from '../componentes/TablaPrestamos.jsx';
import { useGenerosQuery, useLibroQuery } from '../api/biblioteca.js';
import { errorRest } from '../api/errores.js';
import { PRESTAMOS_DEL_LIBRO } from '../graphql/operaciones.js';
import { useConsultaGraphQL } from '../hooks/useConsultaGraphQL.js';
import { useTituloPagina } from '../hooks/useTituloPagina.js';
import { ENLACE_SIMPLE, PANEL, SUBTITULO } from '../utilidades/estilos.js';

function FichaLibro({ libro, nombreGenero }) {
    return (
        <dl className={PANEL + ' grid gap-x-6 gap-y-3 sm:grid-cols-2'}>
            <div><dt className="text-sm text-suave">Autor</dt><dd className="font-medium">{libro.autor}</dd></div>
            <div><dt className="text-sm text-suave">ISBN</dt><dd className="font-medium tabular-nums">{libro.isbn}</dd></div>
            <div><dt className="text-sm text-suave">Año</dt><dd className="font-medium">{libro.anio}</dd></div>
            <div><dt className="text-sm text-suave">Género</dt><dd className="font-medium">{nombreGenero}</dd></div>
            <div className="sm:col-span-2"><dt className="mb-1 text-sm text-suave">Copias</dt><dd><CopiasLibro copias={libro.copias} /></dd></div>
        </dl>
    );
}

function PrestamosDelLibro({ consulta }) {
    if (consulta.error) {
        return <MensajeError fuente="Préstamos · API GraphQL" error={consulta.error} onReintentar={consulta.recargar} />;
    }
    if (!consulta.datos) return <p className="text-suave" role="status">Consultando préstamos…</p>;

    const prestamos = consulta.datos.libro.prestamos;
    const vigentes = prestamos.filter((prestamo) => prestamo.estado !== 'DEVUELTO');
    const devueltos = prestamos.filter((prestamo) => prestamo.estado === 'DEVUELTO');
    return (
        <>
            <h2 className={SUBTITULO + ' mb-3'}>Copias prestadas hoy</h2>
            {vigentes.length ? <TablaPrestamos prestamos={vigentes} mostrar="usuario" titulo="Copias prestadas hoy" /> : <p>Ninguna copia prestada.</p>}
            <h2 className={SUBTITULO + ' mt-8 mb-3'}>Préstamos anteriores</h2>
            {devueltos.length ? <TablaPrestamos prestamos={devueltos} mostrar="usuario" titulo="Préstamos anteriores" /> : <p>Este libro no tiene préstamos anteriores.</p>}
        </>
    );
}

function Libro() {
    const { id } = useParams();
    const ficha = useLibroQuery(id);
    const generos = useGenerosQuery();
    const prestamos = useConsultaGraphQL(PRESTAMOS_DEL_LIBRO, { id }, { omitir: !ficha.data });

    const error = errorRest(ficha.error);
    const noExiste = error?.tipo === 'no-encontrado';
    const titulo = ficha.data?.titulo ?? (noExiste ? 'Libro no encontrado' : 'Libro');
    useTituloPagina(titulo);
    const genero = generos.data?.find((item) => item.id === ficha.data?.genero);

    return (
        <>
            <nav aria-label="Ruta de navegación">
                <ol className="mb-3 flex flex-wrap gap-x-2 text-sm text-suave">
                    <li><Link to="/" className={ENLACE_SIMPLE}>Catálogo</Link></li>
                    {genero && <><li aria-hidden="true">/</li><li><Link to={'/?genero=' + genero.id} className={ENLACE_SIMPLE}>{genero.nombre}</Link></li></>}
                    <li aria-hidden="true">/</li>
                    <li aria-current="page">{titulo}</li>
                </ol>
            </nav>
            <EncabezadoPagina titulo={titulo} />

            {noExiste && <RecursoNoEncontrado mensaje={error.message} ruta="/" textoRuta="Ver el catálogo" />}
            {error && !noExiste && <MensajeError fuente="Ficha del libro · API REST" error={error} onReintentar={ficha.refetch} />}
            {!ficha.data && !error && <p className="text-suave" role="status">Cargando el libro…</p>}
            {ficha.data && (
                <div className="space-y-8">
                    <FichaLibro libro={ficha.data} nombreGenero={genero?.nombre ?? ficha.data.genero} />
                    <section><PrestamosDelLibro consulta={prestamos} /></section>
                </div>
            )}
        </>
    );
}

export default Libro;
