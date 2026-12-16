// Tarjeta de un libro en el catálogo: datos del libro (REST), sus copias (REST) y quién tiene hoy
// las copias prestadas (GraphQL).
import { useId } from 'react';
import { Link } from 'react-router';
import CopiasLibro from './CopiasLibro.jsx';
import Prestatarios from './Prestatarios.jsx';
import { ENLACE_SIMPLE, PANEL } from '../utilidades/estilos.js';

function TarjetaLibro({ libro, prestamos }) {
    const idTitulo = useId();
    return (
        <article className={PANEL + ' flex flex-col gap-3'} aria-labelledby={idTitulo}>
            <div>
                <h2 id={idTitulo} className="text-lg leading-snug font-semibold">
                    <Link to={'/libros/' + libro.id} className={ENLACE_SIMPLE}>{libro.titulo}</Link>
                </h2>
                <p className="text-suave">{libro.autor} · {libro.anio}</p>
                <p className="mt-0.5 text-sm text-suave">ISBN <span className="tabular-nums">{libro.isbn}</span></p>
            </div>
            <CopiasLibro copias={libro.copias} />
            <div className="border-t border-borde pt-3">
                <h3 className="mb-1 text-xs font-semibold tracking-wide text-suave uppercase">Prestado a</h3>
                <Prestatarios prestamos={prestamos} />
            </div>
        </article>
    );
}

export default TarjetaLibro;
