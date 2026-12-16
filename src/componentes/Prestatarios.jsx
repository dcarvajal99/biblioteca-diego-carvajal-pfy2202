// Usuarios que tienen hoy una copia del libro, con la fecha en que deben devolverla. Los datos
// vienen de la API GraphQL: `prestamos` es undefined mientras llegan y null si la consulta falló
// (el aviso del error se muestra una sola vez, sobre el listado).
import { Link } from 'react-router';
import Etiqueta from './Etiqueta.jsx';
import { ENLACE_SIMPLE } from '../utilidades/estilos.js';
import { formatoFecha } from '../utilidades/biblioteca.js';

function Prestatarios({ prestamos }) {
    if (prestamos === undefined) return <p className="text-sm text-suave">Consultando préstamos…</p>;
    if (prestamos === null) return <p className="text-sm text-suave">No se pudieron consultar los préstamos.</p>;
    if (prestamos.length === 0) return <p className="text-sm text-suave">Ninguna copia prestada.</p>;

    return (
        <ul className="space-y-1 text-sm" aria-label="Usuarios con copias prestadas">
            {prestamos.map((prestamo) => (
                <li key={prestamo.id} className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <Link to={'/usuarios/' + prestamo.usuario.id} className={ENLACE_SIMPLE + ' font-medium'}>{prestamo.usuario.nombre}</Link>
                    <span className="text-suave">devuelve el {formatoFecha(prestamo.fechaDevolucion)}</span>
                    {prestamo.estado === 'ATRASADO' && <Etiqueta tono="atraso">Atrasado</Etiqueta>}
                </li>
            ))}
        </ul>
    );
}

export default Prestatarios;
