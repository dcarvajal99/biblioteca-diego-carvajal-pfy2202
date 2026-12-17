# Lecturas para Todos: préstamos de la biblioteca — Evaluación Final Transversal

> **Repositorio:** https://github.com/dcarvajal99/biblioteca-diego-carvajal-pfy2202
> **Sitio publicado (GitHub Pages):** https://dcarvajal99.github.io/biblioteca-diego-carvajal-pfy2202/

Evaluación Final Transversal de la asignatura **Desarrollo Frontend II (PFY2202)**, Duoc UC. Semana 9.

La biblioteca **«Lecturas para Todos»** creció en libros y usuarios, y llevar a mano los préstamos y
las copias disponibles se volvió difícil. Este sistema muestra esa información de forma ordenada:

- **Catálogo por género:** filtra los libros por género literario y muestra **como mucho 10 libros
  por género**. Cada libro indica título, autor e ISBN, sus **copias prestadas y disponibles** y
  **qué usuarios tienen hoy las copias prestadas** (con la fecha en que deben devolverlas).
- **Usuarios y sus préstamos:** lista a los usuarios junto con los libros que tienen hoy en
  préstamo, la fecha en que deben devolverlos y cuántos están atrasados. La ficha de cada usuario muestra su nombre y cada libro que pidió (título, autor, ISBN)
  con las **fechas de préstamo y devolución** y el estado del préstamo.
- **Ficha de cada libro:** sus datos, quién lo tiene hoy y sus préstamos anteriores.

Como pide el caso, el sistema **no tiene login** (se entra directo al catálogo) y **solo lista
información**: no crea, modifica ni elimina datos. Todo el backend es **simulado (mock)** y se
consume por **REST y GraphQL**.

## Resultado

| Herramienta | Comando | Resultado |
|---|---|---|
| Jest + React Testing Library + MSW | `npm run test:cobertura` | **88 pruebas** en 11 archivos, todas pasan |
| Cobertura unitaria (pedido: más de 70%) | `npm run test:cobertura` | **99,74%** sentencias · **98,80%** funciones · **99,68%** líneas · **98,34%** ramas |
| Cypress | `npm run test:e2e` | **9 pruebas E2E** en 4 archivos, todas pasan |
| Cobertura E2E (pedido: más de 50%) | `npm run test:e2e` | **90,41%** sentencias · **91,22%** funciones · **93,06%** líneas · **72,35%** ramas |
| ESLint | `npm run lint` | Sin errores ni advertencias |

Los mínimos quedan como umbrales: `jest.config.js` exige 90% en las pruebas unitarias y `.nycrc.json`
exige 50% en las E2E. Si la cobertura baja, el comando falla.

## Tecnologías

| Parte | Tecnología |
|---|---|
| Interfaz | HTML, JavaScript, CSS, **React 19** y **Tailwind CSS 4**, compilados con Vite |
| Navegación | **React Router 7** (rutas como datos, carga diferida de páginas, rutas dinámicas) |
| Estado | **React Redux** con **Redux Toolkit**: slices de filtros y **RTK Query** para la API REST |
| API REST | RTK Query (`fetchBaseQuery`) |
| API GraphQL | **Apollo Client 4** |
| Backend mock | **Mock Service Worker (MSW) 2**: handlers REST y un esquema GraphQL real (`graphql`) |
| Pruebas unitarias | **Jest 30** + **React Testing Library** + `user-event`, con MSW en Node |
| Pruebas E2E | **Cypress 15**, con cobertura medida por istanbul (`istanbul-lib-instrument`, `@cypress/code-coverage`, `nyc`) |
| Calidad | **ESLint 10** (React, hooks, Jest, Testing Library y Cypress) |

## Cómo ejecutarlo

Requisitos: **Node 20.19 o superior** y npm.

```bash
git clone https://github.com/dcarvajal99/biblioteca-diego-carvajal-pfy2202.git
cd biblioteca-diego-carvajal-pfy2202
npm install
npm run dev
```

Abre la dirección que muestra la terminal (por ejemplo, `http://localhost:5173/biblioteca-diego-carvajal-pfy2202/`).
El backend simulado arranca solo en el navegador: no hay que levantar ningún servidor aparte.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Sitio en desarrollo, con recarga en caliente |
| `npm run build` | Versión para publicar en `dist/` (y revisa que no lleve instrumentación de pruebas) |
| `npm run preview` | Sirve la versión de `dist/` |
| `npm run lint` | ESLint en todo el proyecto |
| `npm test` | Pruebas unitarias con Jest |
| `npm run test:cobertura` | Jest con cobertura (informe HTML en `cobertura/index.html`) |
| `npm run test:e2e` | Compila el sitio instrumentado, corre Cypress y arma la cobertura E2E (`cobertura-e2e/index.html`) |
| `npm run e2e:abrir` | Cypress interactivo (con `npm run e2e:servidor` corriendo en otra terminal) |
| `npm run revisar` | ESLint + Jest con cobertura + Cypress con cobertura |
| `npm run deploy` | Publica `dist/` en GitHub Pages |

## Cómo funciona

### Rutas (React Router)

| Ruta | Página | Datos |
|---|---|---|
| `/` y `/?genero=fantasia` | Catálogo por género | REST `GET /api/generos` y `GET /api/libros?genero=` + GraphQL `PrestatariosDelGenero` |
| `/libros/:id` | Ficha de un libro | REST `GET /api/libros/:id` + GraphQL `PrestamosDelLibro` |
| `/usuarios` | Usuarios | REST `GET /api/usuarios` |
| `/usuarios/:id` | Ficha de un usuario | GraphQL `UsuarioConPrestamos` |
| cualquier otra | Página no encontrada | — |

El árbol de rutas es un arreglo exportado (`src/rutas/rutas.jsx`): `main.jsx` lo usa con
`createBrowserRouter` y las pruebas con `createMemoryRouter`. Las páginas se cargan bajo demanda
(`lazy` + `Suspense`), y al cambiar de página el foco pasa al contenido y cambia el título.

### Estado (React Redux)

`src/store/store.js` crea el store con `configureStore`:

- **`catalogo`** (`catalogoSlice.js`): orden de los libros (título, autor, más disponibles) y la
  opción «Solo libros con copias disponibles».
- **`usuarios`** (`usuariosSlice.js`): texto de búsqueda y filtro (todos, con préstamos, con
  atrasos). Se conserva al abrir la ficha de un usuario y volver.
- **`bibliotecaApi`** (`src/api/biblioteca.js`): la API REST con **RTK Query**. Guarda cada
  respuesta en el store; dos componentes que piden lo mismo comparten una sola petición.

El género elegido vive en la URL (`?genero=`), para que el enlace se pueda compartir y el botón
Atrás lo recupere. Las páginas leen el estado con `useSelector` y lo cambian con `useDispatch`.

### Backend mock (MSW): REST y GraphQL

`src/mocks/` es el backend simulado: `datos.js` (7 géneros, 40 libros, 12 usuarios, 31 préstamos),
`handlers.js` (la API REST) y `esquema.js` (la API GraphQL).

| API | Operación | Respuesta |
|---|---|---|
| REST | `GET /api/generos` | Géneros con cuántos libros tiene cada uno |
| REST | `GET /api/libros?genero=:id&limite=10` | Como mucho 10 libros del género, con sus copias; 400 sin género, 404 si no existe |
| REST | `GET /api/libros/:id` | Ficha del libro con sus copias; 404 si no existe |
| REST | `GET /api/usuarios` | Usuarios con los libros que tienen prestados (título y devolución) y sus atrasos |
| GraphQL | `librosDelGenero(genero, limite)` | Libros con sus préstamos activos y cada usuario |
| GraphQL | `libro(id)` | Libro con todos sus préstamos |
| GraphQL | `usuario(id)` | Usuario con cada préstamo y cada libro (título, autor, ISBN) |

REST entrega el catálogo (listas y fichas); GraphQL, los datos relacionados (libro ↔ préstamo ↔
usuario) en una sola consulta y solo con los campos que muestra cada pantalla. En la ficha de un
libro, la consulta GraphQL se hace recién cuando la API REST confirma que el libro existe.

Los datos simulados están fechados al **16 de diciembre de 2026**: un préstamo vencido antes de
esa fecha aparece como **atrasado**. Así la aplicación y las pruebas muestran siempre lo mismo.

## Pruebas unitarias (Jest + React Testing Library + MSW)

- `pruebas/servidor.js` levanta en Node los mismos handlers de MSW que usa el navegador: todas las
  integraciones con el backend (REST y GraphQL) se responden con mocks.
- `pruebas/sitio.jsx` dibuja la aplicación completa (store de Redux, Apollo y rutas) en la dirección
  que pida cada prueba.
- Las pruebas cubren los datos, las dos APIs, los errores, el orden y los filtros, el store, las
  rutas y cada página: carga, datos, filtros, errores 404 y 500 con «Reintentar», y navegación.
- `pruebas/matriz-de-casos.md` describe cada caso con su código (B, R, G, E, U, S, N, C, L, P, K, X).

## Pruebas E2E (Cypress) y su cobertura

`npm run test:e2e` compila el sitio en modo `e2e` (un plugin de `vite.config.js` instrumenta con
istanbul el código fuente de `src/`, antes de transformar el JSX), lo sirve con `vite preview` en el puerto 4186 y corre Cypress. `@cypress/code-coverage`
junta lo que recorrió cada prueba y `nyc` arma el informe en `cobertura-e2e/` y comprueba el mínimo.

| Caso | Flujo |
|---|---|
| X1 | Catálogo: 10 de 12 libros de Novela con ISBN, copias y prestatarios; cambio de género y Atrás |
| X2 | Ordenar por disponibles y ver solo los libros con copias disponibles |
| X3 | Abrir un libro: ficha, préstamos vigentes e historial; paso a un usuario |
| X4 | Libro inexistente: aviso sin «Reintentar» y vuelta al catálogo |
| X5 | Usuarios con atrasos y sus libros prestados; ficha con libros, ISBN, fechas y estado |
| X6 | Búsqueda sin tildes que se conserva (Redux) al volver de la ficha |
| X7 | Usuario inexistente: aviso y vuelta al listado |
| X8 | Menú entre catálogo y usuarios; recarga de una ruta interna |
| X9 | Dirección inexistente; catálogo y usuarios en un teléfono, sin desborde |

## Estructura

```
src/
├── api/          RTK Query (REST), dirección de las APIs y traducción de errores
├── componentes/  Plantilla, cabecera, tarjetas de libro, copias, tablas de préstamos, avisos
├── graphql/      Cliente de Apollo y consultas GraphQL
├── hooks/        useConsultaGraphQL y título de la página
├── mocks/        Backend simulado: datos, handlers REST, esquema GraphQL y Service Worker
├── paginas/      Catalogo, Libro, Usuarios, Usuario y NoEncontrada
├── rutas/        Árbol de rutas y páginas publicadas
├── store/        Store de Redux y slices de filtros
└── utilidades/   Orden, filtros, formato y clases de Tailwind
pruebas/          88 pruebas de Jest, servidor MSW, ayudantes y matriz de casos
cypress/          9 pruebas E2E y comandos propios
capturas/         Evidencia: informes de cobertura y capturas de Cypress
```

## Capturas

| Archivo | Qué muestra |
|---|---|
| `capturas/01-cobertura-unitaria.png` | Informe de cobertura de Jest |
| `capturas/02-catalogo.png` | Catálogo: 10 de 12 libros de Novela, con copias y prestatarios |
| `capturas/03-filtro-disponibles.png` | Orden por disponibles y solo libros con copias disponibles |
| `capturas/04-libro.png` | Ficha de un libro con sus préstamos |
| `capturas/05-usuarios-atrasos.png` | Usuarios con atrasos y los libros que tienen prestados |
| `capturas/06-usuario.png` | Ficha de un usuario: libros, ISBN, fechas y estado |
| `capturas/07-telefono.png` | Catálogo en un teléfono |
| `capturas/08-libro-inexistente.png` | Libro inexistente |
| `capturas/09-cobertura-e2e.png` | Informe de cobertura de las pruebas E2E |

Las capturas 02 a 08 las toma Cypress durante `npm run test:e2e` (`cy.screenshot`).

## Autor

Diego Carvajal — Desarrollo Frontend II (PFY2202), Duoc UC, 2026.
