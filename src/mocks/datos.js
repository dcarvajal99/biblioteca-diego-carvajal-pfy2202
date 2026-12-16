// Datos del backend simulado de la biblioteca «Lecturas para Todos»: géneros, libros, usuarios y
// préstamos. Son datos de ejemplo (los ISBN se generan con un dígito verificador válido, pero no
// corresponden a ediciones reales). El estado de cada préstamo se calcula respecto de
// FECHA_DATOS, el día en que «se tomó» esta copia de la base de datos: así la aplicación y las
// pruebas muestran siempre lo mismo, sin depender del reloj del equipo.

export const FECHA_DATOS = '2026-12-16';

// Máximo de libros que entrega la API por género (lo pide el caso).
export const MAXIMO_POR_GENERO = 10;

export const GENEROS = [
    { id: 'novela', nombre: 'Novela' },
    { id: 'ciencia-ficcion', nombre: 'Ciencia ficción' },
    { id: 'fantasia', nombre: 'Fantasía' },
    { id: 'misterio', nombre: 'Misterio' },
    { id: 'poesia', nombre: 'Poesía' },
    { id: 'historia', nombre: 'Historia' },
    { id: 'infantil', nombre: 'Infantil' },
];

// ISBN-13 con prefijo chileno (978-956) y dígito verificador calculado.
function isbn(numero) {
    const digitos = '978956' + String(numero).padStart(6, '0');
    const suma = [...digitos].reduce((total, digito, i) => total + Number(digito) * (i % 2 === 0 ? 1 : 3), 0);
    const verificador = (10 - (suma % 10)) % 10;
    return `978-956-${digitos.slice(6, 8)}-${digitos.slice(8)}-${verificador}`;
}

// [id, título, autor, año, género, copias]
const FILAS_LIBROS = [
    // Novela: 12 libros, más del máximo por género
    ['cien-anos-de-soledad', 'Cien años de soledad', 'Gabriel García Márquez', 1967, 'novela', 5],
    ['la-casa-de-los-espiritus', 'La casa de los espíritus', 'Isabel Allende', 1982, 'novela', 4],
    ['rayuela', 'Rayuela', 'Julio Cortázar', 1963, 'novela', 3],
    ['pedro-paramo', 'Pedro Páramo', 'Juan Rulfo', 1955, 'novela', 3],
    ['el-tunel', 'El túnel', 'Ernesto Sabato', 1948, 'novela', 2],
    ['la-tregua', 'La tregua', 'Mario Benedetti', 1960, 'novela', 3],
    ['hijo-de-ladron', 'Hijo de ladrón', 'Manuel Rojas', 1951, 'novela', 2],
    ['el-obsceno-pajaro-de-la-noche', 'El obsceno pájaro de la noche', 'José Donoso', 1970, 'novela', 2],
    ['la-amortajada', 'La amortajada', 'María Luisa Bombal', 1938, 'novela', 2],
    ['los-detectives-salvajes', 'Los detectives salvajes', 'Roberto Bolaño', 1998, 'novela', 3],
    ['don-quijote-de-la-mancha', 'Don Quijote de la Mancha', 'Miguel de Cervantes', 1605, 'novela', 4],
    ['orgullo-y-prejuicio', 'Orgullo y prejuicio', 'Jane Austen', 1813, 'novela', 3],
    // Ciencia ficción
    ['fahrenheit-451', 'Fahrenheit 451', 'Ray Bradbury', 1953, 'ciencia-ficcion', 3],
    ['un-mundo-feliz', 'Un mundo feliz', 'Aldous Huxley', 1932, 'ciencia-ficcion', 2],
    ['1984', '1984', 'George Orwell', 1949, 'ciencia-ficcion', 4],
    ['fundacion', 'Fundación', 'Isaac Asimov', 1951, 'ciencia-ficcion', 2],
    ['dune', 'Dune', 'Frank Herbert', 1965, 'ciencia-ficcion', 2],
    ['la-mano-izquierda-de-la-oscuridad', 'La mano izquierda de la oscuridad', 'Ursula K. Le Guin', 1969, 'ciencia-ficcion', 1],
    // Fantasía
    ['el-hobbit', 'El hobbit', 'J. R. R. Tolkien', 1937, 'fantasia', 4],
    ['la-historia-interminable', 'La historia interminable', 'Michael Ende', 1979, 'fantasia', 2],
    ['un-mago-de-terramar', 'Un mago de Terramar', 'Ursula K. Le Guin', 1968, 'fantasia', 2],
    ['las-cronicas-de-narnia', 'Las crónicas de Narnia', 'C. S. Lewis', 1950, 'fantasia', 3],
    ['el-nombre-del-viento', 'El nombre del viento', 'Patrick Rothfuss', 2007, 'fantasia', 2],
    // Misterio
    ['asesinato-en-el-orient-express', 'Asesinato en el Orient Express', 'Agatha Christie', 1934, 'misterio', 3],
    ['el-perro-de-los-baskerville', 'El perro de los Baskerville', 'Arthur Conan Doyle', 1902, 'misterio', 2],
    ['el-nombre-de-la-rosa', 'El nombre de la rosa', 'Umberto Eco', 1980, 'misterio', 2],
    ['la-sombra-del-viento', 'La sombra del viento', 'Carlos Ruiz Zafón', 2001, 'misterio', 3],
    ['el-halcon-maltes', 'El halcón maltés', 'Dashiell Hammett', 1930, 'misterio', 1],
    // Poesía
    ['veinte-poemas-de-amor', 'Veinte poemas de amor y una canción desesperada', 'Pablo Neruda', 1924, 'poesia', 4],
    ['desolacion', 'Desolación', 'Gabriela Mistral', 1922, 'poesia', 2],
    ['altazor', 'Altazor', 'Vicente Huidobro', 1931, 'poesia', 1],
    ['poemas-y-antipoemas', 'Poemas y antipoemas', 'Nicanor Parra', 1954, 'poesia', 2],
    // Historia
    ['breve-historia-de-chile', 'Breve historia de Chile', 'Jaime Eyzaguirre', 1973, 'historia', 2],
    ['sapiens', 'Sapiens: de animales a dioses', 'Yuval Noah Harari', 2011, 'historia', 3],
    ['las-venas-abiertas-de-america-latina', 'Las venas abiertas de América Latina', 'Eduardo Galeano', 1971, 'historia', 2],
    ['el-diario-de-ana-frank', 'El diario de Ana Frank', 'Ana Frank', 1947, 'historia', 2],
    // Infantil
    ['el-principito', 'El principito', 'Antoine de Saint-Exupéry', 1943, 'infantil', 5],
    ['papelucho', 'Papelucho', 'Marcela Paz', 1947, 'infantil', 4],
    ['alicia-en-el-pais-de-las-maravillas', 'Alicia en el país de las maravillas', 'Lewis Carroll', 1865, 'infantil', 2],
    ['matilda', 'Matilda', 'Roald Dahl', 1988, 'infantil', 2],
];

export const LIBROS = FILAS_LIBROS.map(([id, titulo, autor, anio, genero, copias], indice) => ({
    id, titulo, autor, anio, genero, copias, isbn: isbn(100 + indice * 7),
}));

export const USUARIOS = [
    { id: 'u-camila-rojas', nombre: 'Camila Rojas', correo: 'camila.rojas@correo.cl', tipo: 'Estudiante' },
    { id: 'u-matias-gonzalez', nombre: 'Matías González', correo: 'matias.gonzalez@correo.cl', tipo: 'Estudiante' },
    { id: 'u-valentina-munoz', nombre: 'Valentina Muñoz', correo: 'valentina.munoz@correo.cl', tipo: 'Docente' },
    { id: 'u-benjamin-soto', nombre: 'Benjamín Soto', correo: 'benjamin.soto@correo.cl', tipo: 'Comunidad' },
    { id: 'u-isidora-perez', nombre: 'Isidora Pérez', correo: 'isidora.perez@correo.cl', tipo: 'Estudiante' },
    { id: 'u-tomas-silva', nombre: 'Tomás Silva', correo: 'tomas.silva@correo.cl', tipo: 'Docente' },
    { id: 'u-florencia-diaz', nombre: 'Florencia Díaz', correo: 'florencia.diaz@correo.cl', tipo: 'Comunidad' },
    { id: 'u-agustin-reyes', nombre: 'Agustín Reyes', correo: 'agustin.reyes@correo.cl', tipo: 'Estudiante' },
    { id: 'u-martina-fuentes', nombre: 'Martina Fuentes', correo: 'martina.fuentes@correo.cl', tipo: 'Estudiante' },
    { id: 'u-joaquin-vargas', nombre: 'Joaquín Vargas', correo: 'joaquin.vargas@correo.cl', tipo: 'Comunidad' },
    { id: 'u-antonia-castillo', nombre: 'Antonia Castillo', correo: 'antonia.castillo@correo.cl', tipo: 'Docente' },
    { id: 'u-vicente-morales', nombre: 'Vicente Morales', correo: 'vicente.morales@correo.cl', tipo: 'Estudiante' },
];

// [id, libro, usuario, fecha de préstamo, fecha de devolución pactada, devuelto el (o null)]
const FILAS_PRESTAMOS = [
    // Préstamos vigentes
    ['p01', 'cien-anos-de-soledad', 'u-camila-rojas', '2026-12-02', '2026-12-23', null],
    ['p02', 'cien-anos-de-soledad', 'u-matias-gonzalez', '2026-12-05', '2026-12-26', null],
    ['p03', 'cien-anos-de-soledad', 'u-tomas-silva', '2026-12-10', '2026-12-31', null],
    ['p04', 'rayuela', 'u-valentina-munoz', '2026-11-28', '2026-12-19', null],
    ['p05', 'rayuela', 'u-isidora-perez', '2026-12-01', '2026-12-22', null],
    ['p06', 'rayuela', 'u-agustin-reyes', '2026-12-09', '2026-12-30', null],
    ['p07', 'el-tunel', 'u-benjamin-soto', '2026-11-20', '2026-12-11', null],
    ['p08', 'la-tregua', 'u-martina-fuentes', '2026-12-12', '2027-01-02', null],
    ['p09', 'pedro-paramo', 'u-joaquin-vargas', '2026-11-25', '2026-12-16', null],
    ['p10', 'los-detectives-salvajes', 'u-antonia-castillo', '2026-12-03', '2026-12-24', null],
    ['p11', 'fahrenheit-451', 'u-camila-rojas', '2026-12-08', '2026-12-29', null],
    ['p12', '1984', 'u-vicente-morales', '2026-11-18', '2026-12-09', null],
    ['p13', '1984', 'u-florencia-diaz', '2026-12-11', '2027-01-01', null],
    ['p14', 'dune', 'u-matias-gonzalez', '2026-12-04', '2026-12-25', null],
    ['p15', 'dune', 'u-tomas-silva', '2026-12-06', '2026-12-27', null],
    ['p16', 'la-mano-izquierda-de-la-oscuridad', 'u-valentina-munoz', '2026-11-30', '2026-12-21', null],
    ['p17', 'el-hobbit', 'u-isidora-perez', '2026-12-07', '2026-12-28', null],
    ['p18', 'el-nombre-del-viento', 'u-agustin-reyes', '2026-11-15', '2026-12-06', null],
    ['p19', 'asesinato-en-el-orient-express', 'u-martina-fuentes', '2026-12-13', '2027-01-03', null],
    ['p20', 'el-halcon-maltes', 'u-benjamin-soto', '2026-12-01', '2026-12-22', null],
    ['p21', 'veinte-poemas-de-amor', 'u-antonia-castillo', '2026-12-10', '2026-12-31', null],
    ['p22', 'altazor', 'u-joaquin-vargas', '2026-11-22', '2026-12-13', null],
    ['p23', 'sapiens', 'u-vicente-morales', '2026-12-02', '2026-12-23', null],
    ['p24', 'el-principito', 'u-florencia-diaz', '2026-12-14', '2027-01-04', null],
    ['p25', 'papelucho', 'u-camila-rojas', '2026-12-14', '2027-01-04', null],
    // Préstamos ya devueltos (historial)
    ['p26', 'cien-anos-de-soledad', 'u-isidora-perez', '2026-10-01', '2026-10-22', '2026-10-20'],
    ['p27', 'rayuela', 'u-tomas-silva', '2026-10-15', '2026-11-05', '2026-11-08'],
    ['p28', 'el-hobbit', 'u-camila-rojas', '2026-09-20', '2026-10-11', '2026-10-09'],
    ['p29', '1984', 'u-matias-gonzalez', '2026-10-03', '2026-10-24', '2026-10-24'],
    ['p30', 'el-principito', 'u-valentina-munoz', '2026-11-01', '2026-11-22', '2026-11-19'],
    ['p31', 'dune', 'u-agustin-reyes', '2026-10-10', '2026-10-31', '2026-10-29'],
];

export const PRESTAMOS = FILAS_PRESTAMOS.map(([id, libroId, usuarioId, fechaPrestamo, fechaDevolucion, devueltoEl]) => ({
    id, libroId, usuarioId, fechaPrestamo, fechaDevolucion, devueltoEl,
}));

// Estado de un préstamo a la fecha de los datos: DEVUELTO, ATRASADO (venció sin devolverse) o
// ACTIVO. Una devolución pactada para el mismo día de los datos todavía no está atrasada.
export function estadoPrestamo(prestamo, hoy = FECHA_DATOS) {
    if (prestamo.devueltoEl) return 'DEVUELTO';
    return prestamo.fechaDevolucion < hoy ? 'ATRASADO' : 'ACTIVO';
}

export const prestamosActivos = (prestamos) => prestamos.filter((prestamo) => !prestamo.devueltoEl);

// Copias de un libro: cuántas tiene la biblioteca, cuántas están prestadas y cuántas disponibles.
export function copiasDe(libro) {
    const prestadas = prestamosActivos(PRESTAMOS).filter((prestamo) => prestamo.libroId === libro.id).length;
    return { total: libro.copias, prestadas, disponibles: libro.copias - prestadas };
}
