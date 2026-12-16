// Aviso para un libro o un usuario que no existe (la API respondió 404 o NOT_FOUND). No ofrece
// «Reintentar», porque repetir la consulta no cambia el resultado: ofrece volver al listado.
import Boton from './Boton.jsx';

function RecursoNoEncontrado({ mensaje, ruta, textoRuta }) {
    return (
        <div className="rounded-lg border border-borde bg-blanco p-5">
            <p>{mensaje} Puede que el enlace esté mal escrito o que el registro ya no exista.</p>
            <div className="mt-3">
                <Boton ruta={ruta} variante="principal">{textoRuta}</Boton>
            </div>
        </div>
    );
}

export default RecursoNoEncontrado;
