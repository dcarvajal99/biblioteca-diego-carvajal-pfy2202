// Estado de un préstamo como etiqueta: «Prestado», «Atrasado» (venció la fecha de devolución)
// o «Devuelto».
import Etiqueta from './Etiqueta.jsx';
import { NOMBRE_ESTADO } from '../utilidades/biblioteca.js';

const TONO = { ACTIVO: 'acento', ATRASADO: 'atraso', DEVUELTO: 'neutro' };

function EstadoPrestamo({ estado }) {
    return <Etiqueta tono={TONO[estado]}>{NOMBRE_ESTADO[estado]}</Etiqueta>;
}

export default EstadoPrestamo;
