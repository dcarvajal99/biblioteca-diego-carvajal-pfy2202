// Reglas puras de la interfaz: ordenar y filtrar libros y usuarios, y dar formato a fechas,
// estados y cantidades. Sin React ni Redux, así se prueban con datos fijos.

export const ORDENES = [
    { id: 'titulo', nombre: 'Título' },
    { id: 'autor', nombre: 'Autor' },
    { id: 'disponibles', nombre: 'Más disponibles' },
];

export const FILTROS_USUARIOS = [
    { id: 'todos', nombre: 'Todos' },
    { id: 'con-prestamos', nombre: 'Con préstamos' },
    { id: 'atrasados', nombre: 'Con atrasos' },
];

const comparador = new Intl.Collator('es', { sensitivity: 'base' });

// Libros que muestra el catálogo según los filtros de Redux. No modifica el arreglo recibido.
export function librosVisibles(libros, { orden, soloDisponibles }) {
    const lista = soloDisponibles ? libros.filter((libro) => libro.copias.disponibles > 0) : [...libros];
    if (orden === 'autor') return lista.sort((a, b) => comparador.compare(a.autor, b.autor) || comparador.compare(a.titulo, b.titulo));
    if (orden === 'disponibles') return lista.sort((a, b) => b.copias.disponibles - a.copias.disponibles || comparador.compare(a.titulo, b.titulo));
    return lista.sort((a, b) => comparador.compare(a.titulo, b.titulo));
}

// Sin tildes ni mayúsculas: «matias» encuentra a «Matías».
export function normalizar(texto) {
    return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

export function usuariosVisibles(usuarios, { busqueda, filtro }) {
    const texto = normalizar(busqueda);
    return usuarios.filter((usuario) => {
        if (filtro === 'con-prestamos' && usuario.prestamosActivos === 0) return false;
        if (filtro === 'atrasados' && usuario.atrasados === 0) return false;
        return !texto || normalizar(usuario.nombre).includes(texto) || normalizar(usuario.correo).includes(texto);
    });
}

export function contarPorFiltro(usuarios) {
    return {
        todos: usuarios.length,
        'con-prestamos': usuarios.filter((usuario) => usuario.prestamosActivos > 0).length,
        atrasados: usuarios.filter((usuario) => usuario.atrasados > 0).length,
    };
}

// '2026-12-02' → '2 dic 2026'. Se formatea en UTC: la fecha no cambia con la zona horaria.
const FORMATO_FECHA = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export function formatoFecha(fecha) {
    return FORMATO_FECHA.format(new Date(fecha + 'T00:00:00Z')).replace('.', '');
}

export const NOMBRE_ESTADO = { ACTIVO: 'Prestado', ATRASADO: 'Atrasado', DEVUELTO: 'Devuelto' };

export function contar(cantidad, singular, plural) {
    return cantidad + ' ' + (cantidad === 1 ? singular : plural);
}
