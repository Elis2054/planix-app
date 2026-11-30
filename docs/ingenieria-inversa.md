# Ingeniería inversa · <Sitio de referencia>

> Historia H1.1. Estudia el sitio con las DevTools del navegador (F12) y documenta al menos
> 10 hallazgos con capturas. Guarda las capturas en `docs/img/`.
>
> Reglas: se recrea la experiencia, no la marca. No descargues sus archivos; no recrees
> pantallas de inicio de sesión ni de pago.

## 1. Estructura (pestaña Elements)

- **Etiquetas semánticas usadas y faltantes:** En la aplicación web (`://trello.com...`), la estructura principal se monta dentro de un contenedor raíz (`#trello-root`) y abusa de contenedores genéricos (`div`, `span`, `button`). Usa etiquetas semánticas puntuales como `<header>` (para la barra de navegación superior), `<nav>` (para menús de espacios de trabajo y filtros), `<main>` (para el lienzo principal del tablero) y encabezados (`<h1>` para el título del tablero, `<h2>` para los títulos de las listas). **Faltan** etiquetas como `<article>` para cada tarjeta individual (suelen implementarse como `<li>` o `<div>` con atributos `data-testid="trello-card"`) y `<aside>` en algunos paneles desplegables.
- **Organización del layout (Flexbox, Grid):** Combina **CSS Grid** y **Flexbox**. La estructura general de la pantalla utiliza un contenedor vertical (`display: flex; flex-direction: column; height: 100vh`) para fijar la cabecera superior y dejar que el área del tablero ocupe el resto de la pantalla. El lienzo del tablero (`#board`) emplea `display: flex; flex-direction: row` con desplazamiento horizontal (`overflow-x: auto`) para alinear las columnas (listas). A su vez, cada lista usa `display: flex; flex-direction: column` para apilar las tarjetas verticalmente con scroll interno (`overflow-y: auto`).


## 2. Sistema de diseño (pestaña Elements → Computed)

| Elemento | Valor |
| --- | --- |
| Color principal | `#0079BF` (Azul clásico de Trello en tableros) y `#0C66E4` (Azul de acción en botones primarios del sistema Atlassian) |
| Color de fondo | `#FFFFFF` (Tarjetas y modales), `#F1F2F4` (Fondo de las columnas/listas en modo claro) y `#1D2125` (Fondo en modo oscuro) |
| Tipografía de títulos | `-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif` (y *Charlie Display* en la web comercial) con `font-weight: 600` o `700` |
| Tipografía de texto | `-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Noto Sans", sans-serif` con `font-weight: 400` |
| Tamaño base del texto | `14px` (con `line-height: 20px` en la interfaz de tableros; `12px` en etiquetas y metadatos) |
| Espaciado típico | Cuadrícula base de 8px: `padding: 8px 12px` en tarjetas, `padding: 8px` en listas y `gap: 8px` (o `12px`) entre columnas y tarjetas |
| Radio de bordes | `8px` en tarjetas (`border-radius: 8px`), `12px` en el contenedor de las listas y `3px` o `4px` en botones e insignias |

## 3. Red (pestaña Network → Fetch/XHR)

**Peticiones al cargar:** Al abrir un tablero se ejecutan peticiones `GET` a la API REST interna de Trello (`/1/boards/{id}`, `/1/members/me`, `/1/organizations/{id}`) para traer la estructura de listas, tarjetas, miembros y etiquetas, además de conexiones WebSocket (`wss://`) para sincronización en tiempo real.
- **Formato de datos (JSON):** Toda la comunicación cliente-servidor utiliza `application/json`. Ejemplo resumido de la respuesta de una tarjeta:
  ```json
  {
    "id": "65a1b2c3d4e5f60012345678",
    "name": "Diseñar arquitectura de datos",
    "idList": "65a1b2c3d4e5f60087654321",
    "pos": 16384,
    "closed": false,
    "labels": [{"id": "lbl1", "name": "Frontend", "color": "blue"}]
  }
  ```
- **Qué pasa en la red cuando filtras o buscas:** El filtrado rápido dentro de un tablero abierto (por palabra clave, etiqueta o miembro) se procesa **localmente en memoria** (sin peticiones `Fetch/XHR` adicionales), actualizando solo la URL. Si se usa el buscador global de la cabecera, se dispara una petición `GET` a `/1/search?query=...` con *debounce* (espera unos milisegundos tras dejar de escribir). Al mover una tarjeta, envía una petición `PUT` a `/1/cards/{id}` actualizando `idList` y `pos`.


## 4. Estado (pestaña Application)

- **Qué guarda en la URL (parámetros):** Utiliza rutas limpias para identificar el recurso (`/b/{shortLink}/{nombre-del-tablero}` para tableros y `/c/{shortLink}/{nombre-tarjeta}` al abrir el modal de una tarjeta). Cuando se aplican filtros en el tablero, añade parámetros de consulta (*query params*) como `?filter=label:blue` o `?filter=member:usuario`.
- **Qué guarda en cookies y localStorage:**
  - **Cookies:** Almacena tokens de sesión y seguridad (`token`, `cloud.session.token`, `atl-xsrf-token`) y preferencias de consentimiento de privacidad (`OptanonConsent`).
  - **localStorage:** Guarda configuraciones locales de la interfaz y caché de estado, como el último tablero visitado, estado colapsado/expandido de la barra lateral, preferencias de tema (claro/oscuro) y borradores de texto sin guardar en tarjetas.

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica | Sitio original | Mi versión |
| --- | --- | --- |
| Rendimiento | 43 | 100 |
| Accesibilidad | 87 | 100 |
| Buenas prácticas | 88 | 96 |

## 6. Hallazgos

| # | Hallazgo | Captura |
| --- | --- | --- |
| 1 | Cabecera global fija (<header>) con barra de búsqueda central, botón de creación rápida (+ Crear), menú de perfil y vista general de Espacios de trabajo. | `![Hallazgo 1](./img/01-header-menu.png)` |
| 2 | Árbol DOM montado sobre `#trello-root` con layout Flexbox vertical y contenedores auxiliares para portales y modales (`#layer-manager-popover`). | `![Hallazgo 2](./img/02-dom-boxmodel.png)` |
| 3 | Lienzo principal (`#board`) con disposición horizontal (`flex-direction: row`) y scroll lateral fluido para navegar entre múltiples columnas. | `![Hallazgo 3](./img/03-tablero-columnas.png)` |
| 4 | Listas con ancho fijo de `272px`, bordes redondeados de `12px`, fondo `#F1F2F4` y scroll vertical independiente para listas con muchas tarjetas. | `![Hallazgo 4](./img/04-lista-boxmodel.png)` |
| 5 | Tarjetas (`border-radius: 8px`, fondo `#FFFFFF`, sombra sutil `0 1px 1px #091E4240`) con separación uniforme mediante `gap: 8px`. | `![Hallazgo 5](./img/05-tarjetas-estilos.png)` |
| 6 | Tipografía de sistema (`14px` base) que garantiza renderizado instantáneo sin esperar fuentes externas en la interfaz de trabajo. | `![Hallazgo 6](./img/06-tipografia.png)` |
| 7 | Sistema de posicionamiento matemático (`pos` en múltiplos de `16384`) observado en los JSON de la pestaña *Network* para reordenar tarjetas sin reescribir toda la lista. | `![Hallazgo 7](./img/07-network-json.png)` |
| 8 | Filtrado instantáneo en cliente que actualiza los parámetros de la URL (`?filter=...`) sin recargar la página ni saturar la red. | `![Hallazgo 8](./img/08-url-filtros.png)` |
| 9 | Persistencia de preferencias de UI (tema y estado del menú lateral) en `localStorage` junto con cookies de sesión en *Application*. | `![Hallazgo 9](./img/09-application-storage.png)` |
| 10 | Auditoría inicial de Lighthouse mostrando penalizaciones en rendimiento por carga pesada de JavaScript en el cliente, usada como línea base para **Planix**. | `![Hallazgo 10](./img/10-lighthouse.png)` |

## 7. Tres mejoras que hice en mi versión (H1.3)

1. Mejora de contraste y claridad visual en etiquetas, botones y estados activos de la marca **Planix**, asegurando cumplimiento WCAG AA.
2. Diseño adaptable limpio a `375 px` (móvil) y `1280 px` (escritorio) sin desbordamiento horizontal no deseado ni saturación vertical.
3. Reordenamiento de tarjetas respaldado por una lista doblemente enlazada (`prev` y `next`) con actualización ordenada, predecible y estable de la vista.
