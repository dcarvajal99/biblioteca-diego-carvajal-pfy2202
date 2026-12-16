// Filtros del catálogo: el género (va en la URL) y, desde el store de Redux, el orden y la opción
// de ver solo los libros con copias disponibles.
import { useId } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import GrupoOpciones from './GrupoOpciones.jsx';
import { alternarSoloDisponibles, cambiarOrden, seleccionarCatalogo } from '../store/catalogoSlice.js';
import { ORDENES } from '../utilidades/biblioteca.js';

function FiltrosCatalogo({ generos, genero, onElegirGenero }) {
    const { orden, soloDisponibles } = useSelector(seleccionarCatalogo);
    const despachar = useDispatch();
    const idOrden = useId();

    return (
        <div className="mb-5 space-y-3">
            <GrupoOpciones etiqueta="Género" opciones={generos} valor={genero} onElegir={onElegirGenero} />
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <div className="flex items-center gap-2">
                    <label htmlFor={idOrden} className="text-suave">Ordenar por</label>
                    <select
                        id={idOrden}
                        className="h-9 rounded-md border border-borde bg-blanco px-2"
                        value={orden}
                        onChange={(evento) => despachar(cambiarOrden(evento.target.value))}
                    >
                        {ORDENES.map((opcion) => <option key={opcion.id} value={opcion.id}>{opcion.nombre}</option>)}
                    </select>
                </div>
                <label className="flex items-center gap-2">
                    <input type="checkbox" className="size-4 accent-acento" checked={soloDisponibles} onChange={() => despachar(alternarSoloDisponibles())} />
                    Solo libros con copias disponibles
                </label>
            </div>
        </div>
    );
}

export default FiltrosCatalogo;
