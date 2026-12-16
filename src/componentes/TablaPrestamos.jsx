// Tabla de préstamos con sus fechas de préstamo y devolución y su estado. En la ficha de un
// usuario la primera columna es el libro (título, autor e ISBN); en la ficha de un libro, el
// usuario. En pantallas angostas la tabla se desplaza hacia el lado dentro de su marco.
import { Link } from 'react-router';
import EstadoPrestamo from './EstadoPrestamo.jsx';
import { ENLACE_SIMPLE } from '../utilidades/estilos.js';
import { formatoFecha } from '../utilidades/biblioteca.js';

function CeldaLibro({ libro }) {
    return (
        <>
            <Link to={'/libros/' + libro.id} className={ENLACE_SIMPLE + ' font-medium'}>{libro.titulo}</Link>
            <span className="block text-suave">{libro.autor}</span>
            <span className="block text-xs text-suave tabular-nums">ISBN {libro.isbn}</span>
        </>
    );
}

function CeldaUsuario({ usuario }) {
    return (
        <>
            <Link to={'/usuarios/' + usuario.id} className={ENLACE_SIMPLE + ' font-medium'}>{usuario.nombre}</Link>
            <span className="block text-suave">{usuario.tipo}</span>
        </>
    );
}

function TablaPrestamos({ prestamos, mostrar, titulo }) {
    return (
        <div className="overflow-x-auto rounded-lg border border-borde bg-blanco">
            <table className="w-full min-w-[36rem] text-left text-sm">
                <caption className="sr-only">{titulo}</caption>
                <thead className="bg-lienzo text-suave">
                    <tr>
                        <th scope="col" className="px-4 py-2 font-medium">{mostrar === 'libro' ? 'Libro' : 'Usuario'}</th>
                        <th scope="col" className="px-4 py-2 font-medium">Préstamo</th>
                        <th scope="col" className="px-4 py-2 font-medium">Devolución</th>
                        <th scope="col" className="px-4 py-2 font-medium">Estado</th>
                    </tr>
                </thead>
                <tbody>
                    {prestamos.map((prestamo) => (
                        <tr key={prestamo.id} className="border-t border-borde align-top">
                            <td className="px-4 py-2.5">
                                {mostrar === 'libro' ? <CeldaLibro libro={prestamo.libro} /> : <CeldaUsuario usuario={prestamo.usuario} />}
                            </td>
                            <td className="px-4 py-2.5 whitespace-nowrap">{formatoFecha(prestamo.fechaPrestamo)}</td>
                            <td className="px-4 py-2.5 whitespace-nowrap">
                                {formatoFecha(prestamo.fechaDevolucion)}
                                {prestamo.devueltoEl && <span className="block text-xs text-suave">Devuelto el {formatoFecha(prestamo.devueltoEl)}</span>}
                            </td>
                            <td className="px-4 py-2.5"><EstadoPrestamo estado={prestamo.estado} /></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default TablaPrestamos;
