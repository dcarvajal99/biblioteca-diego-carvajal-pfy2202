# Matriz de casos

Casos que cubren las pruebas automáticas de Lecturas para Todos. Cada prueba lleva su código al inicio del nombre (por ejemplo, `L4`), así un fallo en la consola se ubica en esta tabla. Ninguna prueba depende del reloj: esperan lo que aparece en pantalla (`findBy`, `waitFor`) o usan temporizadores simulados, y los datos simulados están fechados al 16 de diciembre de 2026.

Total: **88 pruebas de Jest** en 11 archivos y **9 pruebas E2E** de Cypress.

## B · Datos del backend simulado (`pruebas/datos.test.js`)

Consistencia de los datos de los que depende todo el sitio.

| Caso | Comportamiento esperado |
|---|---|
| B1 | Cada libro tiene título, autor, ISBN-13 válido y único, y un género que existe |
| B2 | Un género tiene más libros que el máximo, para ver el tope de 10 |
| B3 | Cada préstamo apunta a un libro y un usuario que existen, y vence después de prestarse |
| B4 | Ningún libro tiene más copias prestadas que las que existen |
| B5 | El estado de un préstamo: devuelto, atrasado si venció o activo (el mismo día aún no vence) |

## R · API REST (`pruebas/rest.test.js`)

`fetch` contra los handlers de MSW en Node.

| Caso | Comportamiento esperado |
|---|---|
| R1 | GET /api/generos lista los 7 géneros con cuántos libros tiene cada uno |
| R2 | GET /api/libros?genero= entrega como mucho 10 libros, aunque se pidan más, y el total del género |
| R3 | Cada libro trae título, autor, ISBN y sus copias prestadas y disponibles |
| R4 | Sin género responde 400 y con un género inexistente 404, ambos con un mensaje |
| R5 | GET /api/libros/:id entrega la ficha con sus copias, o 404 si no existe |
| R6 | GET /api/usuarios entrega cada usuario con los libros que tiene prestados y sus atrasos |

## G · API GraphQL (`pruebas/graphql.test.js`)

Esquema GraphQL simulado y cliente de Apollo.

| Caso | Comportamiento esperado |
|---|---|
| G1 | LibrosDelGenero entrega como mucho 10 libros, con quién tiene cada copia prestada |
| G2 | Un libro trae sus copias y todos sus préstamos, del más reciente al más antiguo, con su estado |
| G3 | Un usuario trae sus préstamos con título, autor e ISBN de cada libro |
| G4 | Un préstamo lleva a su libro y a su usuario |
| G5 | Un libro, usuario o género inexistente es un error con el código NOT_FOUND |
| G6 | Una consulta mal escrita la rechaza el esquema |
| G7 | REST y GraphQL entregan las mismas copias de cada libro (los dos leen los mismos datos) |
| G8 | Las consultas de la aplicación son válidas y Apollo las resuelve |

## E · Errores de las dos APIs (`pruebas/errores.test.js`)

Traducción de los errores de RTK Query y Apollo a un solo formato.

| Caso | Comportamiento esperado |
|---|---|
| E1 | Cada respuesta de RTK Query (404, 500, 400, 403, tiempo agotado, respuesta ilegible, sin red) se traduce a su tipo de error |
| E2 | Sin error no hay nada que mostrar |
| E3 | Un error HTTP se distingue por su código |
| E4 | NOT_FOUND es «no encontrado»; otro error GraphQL es un error de consulta |
| E5 | Una respuesta ilegible es de «respuesta» y cualquier otra falla es de red |

## U · Orden, filtros y formato (`pruebas/utilidades.test.js`)

Funciones puras con datos fijos.

| Caso | Comportamiento esperado |
|---|---|
| U1 | Ordena por título sin importar tildes ni mayúsculas, y no modifica la lista original |
| U2 | Ordena por autor y por más copias disponibles (con el título como desempate) |
| U3 | «solo disponibles» deja fuera los libros sin copias disponibles |
| U4 | La búsqueda ignora tildes, mayúsculas y espacios, y busca también en el correo |
| U5 | Los filtros dejan a quienes tienen préstamos o atrasos, y se combinan con la búsqueda |
| U6 | Las fechas se muestran en español, sin correrse por la zona horaria |
| U7 | Singular y plural |

## S · Store de Redux (`pruebas/store.test.js`)

Reductores de los filtros y caché de RTK Query.

| Caso | Comportamiento esperado |
|---|---|
| S1 | El catálogo parte ordenado por título y mostrando todos los libros |
| S2 | CambiarOrden acepta solo órdenes conocidos y alternarSoloDisponibles cambia la opción |
| S3 | Los filtros de usuarios: buscar, cambiar a un filtro conocido y limpiar todo |
| S4 | Reúne los filtros y la caché de la API REST, y acepta un estado inicial |
| S5 | RTK Query guarda la respuesta: pedir lo mismo otra vez no repite la petición |
| S6 | Si el servidor simulado no pudo iniciar, la consulta termina como falla de red |

## N · Navegación (`pruebas/rutas.test.jsx`)

`matchRoutes` sobre el árbol de rutas exportado.

| Caso | Comportamiento esperado |
|---|---|
| N1 | El inicio es el catálogo y /usuarios el listado de usuarios |
| N2 | Las rutas dinámicas entregan el id del libro o del usuario |
| N3 | Las direcciones que no existen caen en la página no encontrada |
| N4 | Todas las páginas cuelgan de la plantilla común |
| N5 | Se publica una página por cada ruta fija, cada libro y cada usuario del servidor simulado |

## C · Catálogo por género (`pruebas/catalogo.test.jsx`)

Página completa con RTL, `user-event`, Redux, Apollo y MSW.

| Caso | Comportamiento esperado |
|---|---|
| C1 | Parte en Novela y muestra 10 de sus 12 libros, avisando el máximo por género |
| C2 | Cada libro muestra título, autor, ISBN, copias prestadas y disponibles y quién las tiene |
| C3 | Un préstamo vencido se marca como atrasado y un libro sin préstamos lo dice |
| C4 | Elegir un género cambia la URL, la lista y la cantidad |
| C5 | El orden y «solo disponibles» se guardan en Redux y cambian la lista |
| C6 | El estado de Redux se respeta al abrir el catálogo (orden por disponibles) |
| C7 | Si ningún libro tiene copias disponibles, lo explica |
| C8 | Un género que no existe muestra el aviso sin consultar los préstamos por GraphQL |
| C9 | Si falla la API REST de libros, avisa el 500 y «Reintentar» recupera el listado |
| C10 | Si falla la API GraphQL, los libros se ven igual y los préstamos se recuperan con su «Reintentar» |
| C11 | Si falla la lista de géneros, avisa y se recupera al reintentar |

## L · Ficha de un libro (`pruebas/libro.test.jsx`)

Página completa; MSW registra qué peticiones llegaron.

| Caso | Comportamiento esperado |
|---|---|
| L1 | Junta la ficha REST (autor, ISBN, año, género, copias) con los préstamos de GraphQL |
| L2 | La ruta de navegación lleva al género del libro |
| L3 | Un libro sin préstamos lo dice en las dos secciones |
| L4 | Un libro inexistente muestra el aviso sin consultar la API GraphQL |
| L5 | Si falla la ficha REST no se piden los préstamos; al reintentar llegan los dos |
| L6 | Si solo fallan los préstamos, la ficha se ve y los préstamos tienen su propio «Reintentar» |

## P · Usuarios y ficha de un usuario (`pruebas/usuarios.test.jsx`)

Páginas completas con RTL y MSW.

| Caso | Comportamiento esperado |
|---|---|
| P1 | Lista los 12 usuarios junto con los libros que tienen prestados, su devolución y sus atrasos |
| P1b | Un usuario sin préstamos vigentes lo dice en el listado |
| P2 | Buscar sin tildes encuentra al usuario y el texto queda en Redux |
| P3 | El filtro «Con atrasos» deja a los 4 usuarios con préstamos vencidos |
| P4 | Sin coincidencias lo dice y «Limpiar la búsqueda» vuelve a mostrar a todos |
| P5 | La búsqueda se conserva al abrir un usuario y volver |
| P6 | Si falla la API REST de usuarios, avisa y se recupera al reintentar |
| P7 | Muestra el nombre y cada libro pedido con título, autor, ISBN, fechas y estado |
| P8 | Un usuario inexistente (NOT_FOUND) muestra el aviso y lleva al listado |
| P9 | Si falla la API GraphQL, avisa y se recupera al reintentar |
| P10 | Un usuario sin préstamos lo dice |

## K · Sitio completo y componentes comunes (`pruebas/sitio.test.jsx`)

Menú, foco, título, 404, carga y errores.

| Caso | Comportamiento esperado |
|---|---|
| K1 | El menú navega sin recargar, mueve el foco al contenido y cambia el título |
| K2 | «Catálogo» queda marcado también en la ficha de un libro, y el logo vuelve al inicio |
| K3 | Desde una dirección que no existe se puede volver a la página anterior |
| K4 | Si se llega directo a una dirección inexistente, solo se ofrece ir al catálogo |
| K5 | Si la página tarda, el aviso de carga ofrece recargar (temporizadores simulados) |
| K6 | Cada tipo de error (red, tiempo, respuesta, consulta, no encontrado, desconocido) se explica con su título y ofrece «Reintentar» solo si sirve |

## X · Pruebas E2E con Cypress (`cypress/e2e/`)

Recorren el sitio compilado en un navegador real. Las APIs las responde el Service Worker de MSW del propio sitio, y el código fuente va instrumentado con istanbul para medir la cobertura E2E.

| Caso | Archivo | Flujo |
|---|---|---|
| X1 | `1-catalogo.cy.js` | Novela muestra 10 de sus 12 libros, con ISBN, copias y prestatarios; cambiar a Fantasía cambia la URL y Atrás vuelve |
| X2 | `1-catalogo.cy.js` | Ordenar por disponibles y dejar solo los libros con copias disponibles |
| X3 | `2-libro.cy.js` | Abrir un libro desde el catálogo: ficha, préstamos vigentes, historial y paso a la ficha de un usuario |
| X4 | `2-libro.cy.js` | Un libro inexistente muestra el aviso sin «Reintentar» y vuelve al catálogo |
| X5 | `3-usuarios.cy.js` | Filtrar usuarios con atrasos (con sus libros prestados) y abrir uno: libros con título, autor, ISBN, fechas y estado |
| X6 | `3-usuarios.cy.js` | Buscar sin tildes; la búsqueda (en Redux) se conserva al volver desde la ficha |
| X7 | `3-usuarios.cy.js` | Un usuario inexistente muestra el aviso y vuelve al listado |
| X8 | `4-navegacion.cy.js` | El menú navega entre catálogo y usuarios; recargar una ruta interna no la pierde |
| X9 | `4-navegacion.cy.js` | Una dirección inexistente ofrece volver; en un teléfono el catálogo y los usuarios caben sin desborde |
