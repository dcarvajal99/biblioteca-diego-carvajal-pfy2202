// Consultas GraphQL de la aplicación. Cada una pide solo los campos que muestra su pantalla.
import { gql } from '@apollo/client';

// Para el catálogo: quién tiene hoy cada libro del género (los mismos 10 que lista la API REST).
export const PRESTATARIOS_DEL_GENERO = gql`
  query PrestatariosDelGenero($genero: ID!) {
    librosDelGenero(genero: $genero, limite: 10) {
      id
      prestamosActivos {
        id
        fechaPrestamo
        fechaDevolucion
        estado
        usuario { id nombre }
      }
    }
  }
`;

// Para la ficha de un libro: todos sus préstamos, vigentes y devueltos.
export const PRESTAMOS_DEL_LIBRO = gql`
  query PrestamosDelLibro($id: ID!) {
    libro(id: $id) {
      id
      prestamos {
        id
        fechaPrestamo
        fechaDevolucion
        devueltoEl
        estado
        usuario { id nombre tipo }
      }
    }
  }
`;

// Para la ficha de un usuario: sus datos y cada libro que ha pedido, con las fechas.
export const USUARIO_CON_PRESTAMOS = gql`
  query UsuarioConPrestamos($id: ID!) {
    usuario(id: $id) {
      id
      nombre
      correo
      tipo
      prestamos {
        id
        fechaPrestamo
        fechaDevolucion
        devueltoEl
        estado
        libro { id titulo autor isbn }
      }
    }
  }
`;
