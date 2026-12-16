// Fila de cifras destacadas (por ejemplo: préstamos vigentes, atrasados y devueltos).
function Resumen({ cifras, etiqueta }) {
    return (
        <dl className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label={etiqueta}>
            {cifras.map((cifra) => (
                <div key={cifra.nombre} className="rounded-lg border border-borde bg-blanco px-4 py-3">
                    <dt className="text-sm text-suave">{cifra.nombre}</dt>
                    <dd className={'text-2xl font-semibold tabular-nums ' + (cifra.destacar ? 'text-atraso' : '')}>{cifra.valor}</dd>
                </div>
            ))}
        </dl>
    );
}

export default Resumen;
