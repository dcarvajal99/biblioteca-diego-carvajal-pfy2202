// API GraphQL simulada: un esquema real (tipos, argumentos, validación) que se ejecuta con la
// librería `graphql` dentro del handler de MSW. GraphQL calza con los datos relacionados de la
// biblioteca: un libro con sus préstamos y quién los tiene, o un usuario con sus préstamos y cada
// libro, en una sola consulta y solo con los campos que pide la pantalla.
import { GraphQLError, buildSchema, graphql } from 'graphql';
import { GENEROS, LIBROS, MAXIMO_POR_GENERO, PRESTAMOS, USUARIOS, copiasDe, estadoPrestamo } from './datos.js';

export const ESQUEMA = buildSchema(`
  "Copias de un libro en la biblioteca."
  type Copias {
    total: Int!
    prestadas: Int!
    disponibles: Int!
  }

  enum EstadoPrestamo {
    ACTIVO
    ATRASADO
    DEVUELTO
  }

  type Libro {
    id: ID!
    titulo: String!
    autor: String!
    isbn: String!
    anio: Int!
    genero: String!
    copias: Copias!
    "Préstamos que todavía no se devuelven (activos o atrasados)."
    prestamosActivos: [Prestamo!]!
    "Todos los préstamos del libro, del más reciente al más antiguo."
    prestamos: [Prestamo!]!
  }

  type Usuario {
    id: ID!
    nombre: String!
    correo: String!
    tipo: String!
    prestamosActivos: [Prestamo!]!
    prestamos: [Prestamo!]!
  }

  type Prestamo {
    id: ID!
    libro: Libro!
    usuario: Usuario!
    fechaPrestamo: String!
    "Fecha pactada para devolver el libro."
    fechaDevolucion: String!
    "Fecha en que se devolvió, o null si sigue prestado."
    devueltoEl: String
    estado: EstadoPrestamo!
  }

  type Query {
    libro(id: ID!): Libro!
    "Libros de un género, como mucho 10 (el máximo que muestra la biblioteca por género)."
    librosDelGenero(genero: ID!, limite: Int = 10): [Libro!]!
    usuario(id: ID!): Usuario!
  }
`);

const masReciente = (a, b) => b.fechaPrestamo.localeCompare(a.fechaPrestamo);

// Cada objeto expone sus relaciones como funciones: graphql las llama solo si la consulta pide
// ese campo, así no se arma lo que nadie pidió.
function prestamoGQL(prestamo) {
    return {
        ...prestamo,
        estado: estadoPrestamo(prestamo),
        libro: () => libroGQL(LIBROS.find((libro) => libro.id === prestamo.libroId)),
        usuario: () => usuarioGQL(USUARIOS.find((usuario) => usuario.id === prestamo.usuarioId)),
    };
}

function prestamosDonde(condicion, soloActivos) {
    return PRESTAMOS.filter((prestamo) => condicion(prestamo) && (!soloActivos || !prestamo.devueltoEl))
        .sort(masReciente)
        .map(prestamoGQL);
}

function libroGQL(libro) {
    return {
        ...libro,
        copias: () => copiasDe(libro),
        prestamosActivos: () => prestamosDonde((prestamo) => prestamo.libroId === libro.id, true),
        prestamos: () => prestamosDonde((prestamo) => prestamo.libroId === libro.id, false),
    };
}

function usuarioGQL(usuario) {
    return {
        ...usuario,
        prestamosActivos: () => prestamosDonde((prestamo) => prestamo.usuarioId === usuario.id, true),
        prestamos: () => prestamosDonde((prestamo) => prestamo.usuarioId === usuario.id, false),
    };
}

// Un recurso inexistente es un error GraphQL con código: el cliente lo distingue de una falla
// del servidor (graphql/errores.js).
function noExiste(mensaje) {
    return new GraphQLError(mensaje, { extensions: { code: 'NOT_FOUND' } });
}

const RAIZ = {
    libro: ({ id }) => {
        const libro = LIBROS.find((item) => item.id === id);
        if (!libro) throw noExiste('No existe el libro «' + id + '».');
        return libroGQL(libro);
    },
    librosDelGenero: ({ genero, limite }) => {
        if (!GENEROS.some((item) => item.id === genero)) throw noExiste('No existe el género «' + genero + '».');
        const tope = Math.min(Math.max(limite, 0), MAXIMO_POR_GENERO);
        return LIBROS.filter((libro) => libro.genero === genero).slice(0, tope).map(libroGQL);
    },
    usuario: ({ id }) => {
        const usuario = USUARIOS.find((item) => item.id === id);
        if (!usuario) throw noExiste('No existe el usuario «' + id + '».');
        return usuarioGQL(usuario);
    },
};

// Ejecuta una operación y devuelve la respuesta GraphQL ({ data, errors }) lista para enviar.
export async function ejecutar(query, variables) {
    const resultado = await graphql({ schema: ESQUEMA, source: query, rootValue: RAIZ, variableValues: variables });
    return JSON.parse(JSON.stringify(resultado));
}
