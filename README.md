# Nexo — eventos universitarios

Aplicación académica de demostración para descubrir eventos, mantener el catálogo y gestionar inscripciones. La interfaz está hecha con React y consume una API REST de demostración escrita con Node.js.

## Requisitos

- Node.js 20.19+ o 22.12+ (Vite 8).
- npm 10 o pnpm 9.

## Instalación y ejecución

```bash
npm install
npm run api
```

En otra terminal, dentro de esta carpeta:

```bash
npm run dev
```

Abre la dirección local que indique Vite (normalmente `http://localhost:5173`). La API queda disponible en `http://localhost:3001/api/health`. El servidor inicia con los datos de `server/seed.json` y conserva los cambios solo mientras siga ejecutándose; al reiniciarlo vuelve a los datos de ejemplo.

También puedes iniciar ambas partes con `npm run dev:all`.

## Comandos

| Comando | Uso |
| --- | --- |
| `npm run dev` | Servidor de desarrollo frontend |
| `npm run api` | API REST local de demostración |
| `npm run build` | Compilación de producción |
| `npm test` | Pruebas automatizadas con Jest y React Testing Library |

## Funciones incluidas

- Panel de inicio con próximos eventos y métricas.
- Crear, consultar, buscar, editar y eliminar eventos.
- Ver el detalle de un evento y registrar participantes.
- Consultar participantes y los eventos a los que se inscribieron.
- Validación de datos, estados de carga, mensajes de error y confirmación antes de eliminar.
- Diseño adaptable para escritorio y móvil.

## Integración con la API

El cliente Axios centraliza las solicitudes. Durante el desarrollo, Vite reenvía `/api` al puerto 3001. Para integrar el backend institucional, actualiza el proxy de `vite.config.js` y los recursos de `src/api/` si sus rutas o estructuras JSON difieren. La API incluida permite recorrer el flujo completo sin credenciales ni servicios externos.

## Pruebas

Jest y React Testing Library cubren utilidades, validación de formularios e interacción de la lista con búsqueda. La estrategia y los escenarios funcionales principales están descritos en `docs/PA1_Apellido1_Apellido2_Apellido3.pdf`. Si el curso entrega endpoints, conviene ejecutar además la aplicación contra ese servidor y añadir pruebas de contrato para sus respuestas reales.

Verificación de esta versión: 4 suites y 8 pruebas pasan; la compilación de producción pasa; la API local respondió correctamente a consulta de salud, alta de participante, inscripción, consulta filtrada y rechazo de duplicado.

## Estructura

```text
src/
  api/          Cliente HTTP y funciones de eventos e inscripciones
  components/   Navegación, tarjetas, formularios y estados compartidos
  pages/        Inicio, eventos, detalle e inscritos
  utils/        Formato de fechas y categorías
  __tests__/    Pruebas de unidad e integración
server/         API REST de demostración y datos iniciales
docs/           Documento técnico y evidencia de diseño
```

## Repositorio

El código está organizado para versionarse con Git. Antes de entregar, el grupo debe crear un repositorio propio en GitHub, publicar el historial real de trabajo y añadir aquí su URL. No se inventan autores ni commits del equipo.
