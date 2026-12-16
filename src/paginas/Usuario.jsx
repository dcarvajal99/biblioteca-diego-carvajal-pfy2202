// Ficha de un usuario: la ruta dinámica /usuarios/:id. Una sola consulta GraphQL
// (UsuarioConPrestamos) trae su nombre, sus datos y cada libro que ha pedido (título, autor, ISBN)
// con las fechas de préstamo y devolución. Un usuario inexistente es un error NOT_FOUND.
import { Link, useParams } from 'react-router';
import EncabezadoPagina from '../componentes/EncabezadoPagina.jsx';
import MensajeError from '../componentes/MensajeError.jsx';
import RecursoNoEncontrado from '../componentes/RecursoNoEncontrado.jsx';
import Resumen from '../componentes/Resumen.jsx';
import TablaPrestamos from '../componentes/TablaPrestamos.jsx';
import { USUARIO_CON_PRESTAMOS } from '../graphql/operaciones.js';
import { useConsultaGraphQL } from '../hooks/useConsultaGraphQL.js';
import { useTituloPagina } from '../hooks/useTituloPagina.js';
import { ENLACE_SIMPLE, SUBTITULO } from '../utilidades/estilos.js';

function cifrasDe(prestamos) {
    const cuantos = (estado) => prestamos.filter((prestamo) => prestamo.estado === estado).length;
    return [
        { nombre: 'Prestados hoy', valor: cuantos('ACTIVO') + cuantos('ATRASADO') },
        { nombre: 'Atrasados', valor: cuantos('ATRASADO'), destacar: cuantos('ATRASADO') > 0 },
        { nombre: 'Devueltos', valor: cuantos('DEVUELTO') },
        { nombre: 'Préstamos en total', valor: prestamos.length },
    ];
}

function Usuario() {
    const { id } = useParams();
    const consulta = useConsultaGraphQL(USUARIO_CON_PRESTAMOS, { id });
    const usuario = consulta.datos?.usuario;
    const noExiste = consulta.error?.tipo === 'no-encontrado';
    const titulo = usuario?.nombre ?? (noExiste ? 'Usuario no encontrado' : 'Usuario');
    useTituloPagina(titulo);

    return (
        <>
            <nav aria-label="Ruta de navegación">
                <ol className="mb-3 flex flex-wrap gap-x-2 text-sm text-suave">
                    <li><Link to="/usuarios" className={ENLACE_SIMPLE}>Usuarios</Link></li>
                    <li aria-hidden="true">/</li>
                    <li aria-current="page">{titulo}</li>
                </ol>
            </nav>
            <EncabezadoPagina titulo={titulo} texto={usuario && `${usuario.tipo} · ${usuario.correo}`} reservarTexto={!noExiste} />

            {noExiste && <RecursoNoEncontrado mensaje={consulta.error.message} ruta="/usuarios" textoRuta="Ver los usuarios" />}
            {consulta.error && !noExiste && <MensajeError fuente="Usuario · API GraphQL" error={consulta.error} onReintentar={consulta.recargar} />}
            {consulta.cargando && <p className="text-suave" role="status">Cargando el usuario…</p>}
            {usuario && (
                <>
                    <Resumen etiqueta="Resumen de préstamos" cifras={cifrasDe(usuario.prestamos)} />
                    <h2 className={SUBTITULO + ' mb-3'}>Libros pedidos en préstamo</h2>
                    {usuario.prestamos.length ? (
                        <TablaPrestamos prestamos={usuario.prestamos} mostrar="libro" titulo={'Libros pedidos por ' + usuario.nombre} />
                    ) : (
                        <p>Este usuario todavía no ha pedido libros.</p>
                    )}
                </>
            )}
        </>
    );
}

export default Usuario;
