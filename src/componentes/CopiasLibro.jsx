// Copias de un libro: cuántas están prestadas y cuántas disponibles, con una barra que muestra la
// proporción. Sin copias disponibles, el número se destaca.
import { contar } from '../utilidades/biblioteca.js';

function CopiasLibro({ copias }) {
    const { total, prestadas, disponibles } = copias;
    return (
        <div>
            <p className="text-sm">
                <span className="font-semibold tabular-nums">{contar(prestadas, 'prestada', 'prestadas')}</span>
                {' · '}
                <span className={'font-semibold tabular-nums ' + (disponibles === 0 ? 'text-atraso' : 'text-acento')}>
                    {contar(disponibles, 'disponible', 'disponibles')}
                </span>
                <span className="text-suave"> de {total}</span>
            </p>
            <div className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-acento-suave" aria-hidden="true">
                <div className="bg-acento" style={{ width: (prestadas / total) * 100 + '%' }} />
            </div>
        </div>
    );
}

export default CopiasLibro;
