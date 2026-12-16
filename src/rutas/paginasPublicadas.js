// Páginas que se publican como archivo propio (vite.config.js copia index.html para cada una), así
// GitHub Pages responde con estado 200 al recargar una ruta del sitio. Una prueba comprueba que
// coinciden con las rutas y con los libros y usuarios del servidor simulado.
export const PAGINAS_FIJAS = ['usuarios'];

export const LIBROS_PUBLICADOS = [
    'cien-anos-de-soledad', 'la-casa-de-los-espiritus', 'rayuela', 'pedro-paramo', 'el-tunel', 'la-tregua',
    'hijo-de-ladron', 'el-obsceno-pajaro-de-la-noche', 'la-amortajada', 'los-detectives-salvajes',
    'don-quijote-de-la-mancha', 'orgullo-y-prejuicio', 'fahrenheit-451', 'un-mundo-feliz', '1984', 'fundacion',
    'dune', 'la-mano-izquierda-de-la-oscuridad', 'el-hobbit', 'la-historia-interminable', 'un-mago-de-terramar',
    'las-cronicas-de-narnia', 'el-nombre-del-viento', 'asesinato-en-el-orient-express', 'el-perro-de-los-baskerville',
    'el-nombre-de-la-rosa', 'la-sombra-del-viento', 'el-halcon-maltes', 'veinte-poemas-de-amor', 'desolacion',
    'altazor', 'poemas-y-antipoemas', 'breve-historia-de-chile', 'sapiens', 'las-venas-abiertas-de-america-latina',
    'el-diario-de-ana-frank', 'el-principito', 'papelucho', 'alicia-en-el-pais-de-las-maravillas', 'matilda',
];

export const USUARIOS_PUBLICADOS = [
    'u-camila-rojas', 'u-matias-gonzalez', 'u-valentina-munoz', 'u-benjamin-soto', 'u-isidora-perez', 'u-tomas-silva',
    'u-florencia-diaz', 'u-agustin-reyes', 'u-martina-fuentes', 'u-joaquin-vargas', 'u-antonia-castillo', 'u-vicente-morales',
];

export const PAGINAS_PUBLICADAS = [
    ...PAGINAS_FIJAS,
    ...LIBROS_PUBLICADOS.map((id) => 'libros/' + id),
    ...USUARIOS_PUBLICADOS.map((id) => 'usuarios/' + id),
];
