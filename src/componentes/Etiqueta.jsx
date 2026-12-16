// Etiqueta pequeña de texto: el género de un libro, el tipo de usuario o el estado de un
// préstamo. El tono cambia el color: neutro, acento (prestado) o atraso (venció la devolución).
const TONOS = {
    neutro: 'border-borde bg-lienzo text-tinta',
    acento: 'border-acento bg-acento-suave text-acento',
    atraso: 'border-atraso bg-atraso-suave text-atraso',
};

function Etiqueta({ children, tono = 'neutro' }) {
    const colores = TONOS[tono];
    return <span className={'inline-block rounded-full border px-2 py-0.5 text-xs font-medium ' + colores}>{children}</span>;
}

export default Etiqueta;
