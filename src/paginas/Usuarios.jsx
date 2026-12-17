// Usuarios de la biblioteca (API REST, RTK Query) junto con los libros que tienen hoy en préstamo,
// la fecha en que deben devolverlos y cuántos están atrasados. La búsqueda y el filtro viven en Redux: se conservan al abrir un usuario y volver.
import { useId } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router';
import Boton from '../componentes/Boton.jsx';
import EncabezadoPagina from '../componentes/EncabezadoPagina.jsx';
import Etiqueta from '../componentes/Etiqueta.jsx';
import GrupoOpciones from '../componentes/GrupoOpciones.jsx';
import MensajeError from '../componentes/MensajeError.jsx';
import { useUsuariosQuery } from '../api/biblioteca.js';
import { errorRest } from '../api/errores.js';
import { useTituloPagina } from '../hooks/useTituloPagina.js';
import { buscar, cambiarFiltro, limpiarFiltros, seleccionarFiltrosUsuarios } from '../store/usuariosSlice.js';
import { FILTROS_USUARIOS, contar, contarPorFiltro, formatoFecha, usuariosVisibles } from '../utilidades/biblioteca.js';
import { ENLACE_SIMPLE, LINEA_ESTADO } from '../utilidades/estilos.js';

function LibrosPrestados({ libros }) {
    if (libros.length === 0) return <span className="text-suave">Sin libros prestados</span>;
    return (
        <ul className="space-y-1" aria-label="Libros prestados">
            {libros.map((libro) => (
                <li key={libro.id}>
                    <Link to={'/libros/' + libro.id} className={ENLACE_SIMPLE}>{libro.titulo}</Link>
                    <span className={'block text-xs ' + (libro.atrasado ? 'font-medium text-atraso' : 'text-suave')}>
                        {libro.atrasado ? 'Atrasado: debía devolverlo el ' : 'Devuelve el '}{formatoFecha(libro.fechaDevolucion)}
                    </span>
                </li>
            ))}
        </ul>
    );
}

function TablaUsuarios({ usuarios }) {
    return (
        <div className="overflow-x-auto rounded-lg border border-borde bg-blanco">
            <table className="w-full min-w-[40rem] text-left text-sm">
                <caption className="sr-only">Usuarios de la biblioteca</caption>
                <thead className="bg-lienzo text-suave">
                    <tr>
                        <th scope="col" className="px-4 py-2 font-medium">Usuario</th>
                        <th scope="col" className="px-4 py-2 font-medium">Tipo</th>
                        <th scope="col" className="px-4 py-2 font-medium">Libros prestados hoy</th>
                        <th scope="col" className="px-4 py-2 font-medium">Atrasos</th>
                    </tr>
                </thead>
                <tbody>
                    {usuarios.map((usuario) => (
                        <tr key={usuario.id} className="border-t border-borde align-top">
                            <td className="px-4 py-2.5">
                                <Link to={'/usuarios/' + usuario.id} className={ENLACE_SIMPLE + ' font-medium'}>{usuario.nombre}</Link>
                                <span className="block text-suave">{usuario.correo}</span>
                            </td>
                            <td className="px-4 py-2.5">{usuario.tipo}</td>
                            <td className="px-4 py-2.5"><LibrosPrestados libros={usuario.librosPrestados} /></td>
                            <td className="px-4 py-2.5">
                                {usuario.atrasados > 0 ? <Etiqueta tono="atraso">{contar(usuario.atrasados, 'atrasado', 'atrasados')}</Etiqueta> : <span className="text-suave">—</span>}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function Usuarios() {
    useTituloPagina('Usuarios');
    const usuarios = useUsuariosQuery();
    const filtros = useSelector(seleccionarFiltrosUsuarios);
    const despachar = useDispatch();
    const idBusqueda = useId();
    const error = errorRest(usuarios.error);

    const visibles = usuarios.data ? usuariosVisibles(usuarios.data, filtros) : [];
    const cantidades = usuarios.data ? contarPorFiltro(usuarios.data) : {};

    return (
        <>
            <EncabezadoPagina titulo="Usuarios" texto="Personas inscritas en la biblioteca y los libros que tienen en préstamo." />
            <div className="mb-5 flex flex-wrap items-end gap-x-6 gap-y-3">
                <div className="w-full sm:w-72">
                    <label htmlFor={idBusqueda} className="mb-1 block text-sm text-suave">Buscar por nombre o correo</label>
                    <input
                        id={idBusqueda}
                        type="search"
                        className="h-10 w-full rounded-md border border-borde bg-blanco px-3"
                        value={filtros.busqueda}
                        onChange={(evento) => despachar(buscar(evento.target.value))}
                    />
                </div>
                <GrupoOpciones
                    etiqueta="Mostrar"
                    opciones={FILTROS_USUARIOS.map((filtro) => ({ ...filtro, cantidad: cantidades[filtro.id] }))}
                    valor={filtros.filtro}
                    onElegir={(id) => despachar(cambiarFiltro(id))}
                />
            </div>

            {error && <MensajeError fuente="Usuarios · API REST" error={error} onReintentar={usuarios.refetch} />}
            {usuarios.isLoading && <p className={LINEA_ESTADO} role="status">Cargando usuarios…</p>}
            {usuarios.data && (
                <>
                    <p className={LINEA_ESTADO} role="status">
                        {visibles.length === usuarios.data.length ? contar(visibles.length, 'usuario', 'usuarios') : `${visibles.length} de ${contar(usuarios.data.length, 'usuario', 'usuarios')}`}
                    </p>
                    {visibles.length ? <TablaUsuarios usuarios={visibles} /> : (
                        <div className="rounded-lg border border-borde bg-blanco p-5">
                            <p className="mb-3">Ningún usuario coincide con la búsqueda.</p>
                            <Boton tamano="chico" onClick={() => despachar(limpiarFiltros())}>Limpiar la búsqueda</Boton>
                        </div>
                    )}
                </>
            )}
        </>
    );
}

export default Usuarios;
