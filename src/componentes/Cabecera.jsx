// Cabecera del sitio: el logotipo lleva al catálogo y el menú, a los usuarios. «Catálogo» queda
// marcado también en la ficha de un libro, y «Usuarios» en la ficha de un usuario.
import { Link, NavLink, useMatch } from 'react-router';
import { CONTENEDOR } from '../utilidades/estilos.js';

const claseEnlace = ({ isActive }) =>
    'inline-flex items-center rounded-md px-3 py-2 text-sm font-medium ' + (isActive ? 'bg-acento-suave font-semibold text-acento' : 'text-suave hover:text-tinta');

function Cabecera() {
    const enUnLibro = useMatch('/libros/:id');

    return (
        <header className="border-b border-borde bg-blanco">
            <div className={CONTENEDOR + ' flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3'}>
                <Link to="/" className="inline-flex items-center gap-2.5 text-lg font-semibold text-tinta">
                    <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
                        <rect className="fill-acento" width="32" height="32" rx="8" />
                        <path className="fill-none stroke-blanco" strokeWidth="2" strokeLinejoin="round" d="M16 10c-2.5-1.6-5.5-2-8-1.5v14c2.5-.5 5.5-.1 8 1.5 2.5-1.6 5.5-2 8-1.5v-14c-2.5-.5-5.5-.1-8 1.5zm0 0v14" />
                    </svg>
                    <span>Lecturas para Todos</span>
                </Link>
                <nav aria-label="Menú principal" className="flex gap-1">
                    <NavLink to="/" end className={({ isActive }) => claseEnlace({ isActive: isActive || Boolean(enUnLibro) })}>Catálogo</NavLink>
                    <NavLink to="/usuarios" className={claseEnlace}>Usuarios</NavLink>
                </nav>
            </div>
        </header>
    );
}

export default Cabecera;
