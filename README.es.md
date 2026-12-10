<p align="center">
  <img src="assets/icon.svg" width="128" height="128" alt="Icono mysql-mcp-server">
</p>

# mysql-mcp-server

Servidor MCP para consultar y modificar de forma controlada MySQL/MariaDB o PostgreSQL. Un solo binario; el motor se elige con `DB_ENGINE` o, si falta, con `DB_PORT` (`5432` → PostgreSQL, `3306` → MySQL). Pensado para Cursor u otro cliente MCP.

## Requisitos

- Node.js >= 18
- MySQL/MariaDB o PostgreSQL accesible (local, Laragon, RDS, etc.)

## Instalación

```bash
npm install
```

## Configuración

Conexión mediante variables de entorno. Al arrancar se lee un `.env` en el directorio de trabajo (no se sube a Git). Se aceptan claves `DB_*`, `MYSQL_*` y `POSTGRES_*` que el proceso aún no trae.

### Motor

| Variable | Por defecto | Descripción |
|----------|-------------|-------------|
| `DB_ENGINE` | autodetect / `mysql` | `mysql` o `postgres`. Si falta, `DB_PORT=5432` → postgres; `DB_PORT=3306` → mysql |
| `DB_HOST` | `localhost` | Host (antes que `MYSQL_HOST` / `POSTGRES_HOST`) |
| `DB_PORT` | 3306 o 5432 según motor | Puerto |
| `DB_USER` | `root` / `postgres` | Usuario |
| `DB_PASSWORD` | (vacío) | Contraseña |
| `DB_DATABASE` | (opcional) | Base de conexión MySQL o PostgreSQL |
| `DB_SCHEMA` | `public` (solo Postgres) | Schema por defecto para `search_path` y allowlist |
| `DB_ACCESS_MODE` | readonly | Solo `readwrite` habilita escrituras |
| `DB_ALLOWED_DATABASES` | (vacío) | Allowlist `nombre`, `nombre:ro`, `nombre:rw`. En Postgres son **schemas** |
| `DB_PII_COLUMNS` | (vacío) | Columnas extra a enmascarar |
| `DB_SSL` | (vacío) | Solo `required` activa TLS |
| `DB_SSL_CA` / `CERT` / `KEY` | (opcional) | Rutas PEM en disco |
| `DB_SSL_REJECT_UNAUTHORIZED` | true | Solo `false` desactiva verify |

Las variables `MYSQL_*` y `POSTGRES_*` siguen como respaldo (`DB_*` gana si ambas están definidas).

### MySQL / MariaDB (alias `MYSQL_*`)

| Variable         | Por defecto | Descripción              |
|------------------|-------------|--------------------------|
| `MYSQL_HOST`     | localhost   | Host del servidor MySQL  |
| `MYSQL_PORT`     | 3306        | Puerto                   |
| `MYSQL_USER`     | root        | Usuario                  |
| `MYSQL_PASSWORD` | (vacío)     | Contraseña               |
| `MYSQL_DATABASE` | (opcional)  | Base de datos por defecto|
| `MYSQL_ACCESS_MODE` | readonly | Solo el valor exacto `readwrite` habilita `INSERT`, `UPDATE` y `DELETE`. Cualquier otro valor, o la variable ausente, es solo lectura |
| `MYSQL_ALLOWED_DATABASES` | (vacío) | Vacío o ausente: la herramienta puede usar `MYSQL_DATABASE` pero no cambiar a otra base. Lista separada por comas de `nombre`, `nombre:ro` o `nombre:rw` |
| `MYSQL_PII_COLUMNS` | (vacío) | Nombres extra de columna, separados por comas. `email`, `correo`, `phone`, `telefono`, `password`, `contrasena`, `ssn`, `nss` y `token` ya se enmascaran. Un token con espacios o signos se ignora; el resto sigue aplicando. |
| `MYSQL_SSL` | (vacío) | Solo el valor exacto `required` activa TLS. Cualquier otro valor no vacío es un error. Vacío o ausente: sin TLS |
| `MYSQL_SSL_CA` | (opcional) | Ruta a un archivo PEM con la CA. Con `MYSQL_SSL=required`, el archivo debe existir y poder leerse |
| `MYSQL_SSL_CERT` | (opcional) | Ruta al certificado de cliente (mTLS). Exige definir también `MYSQL_SSL_KEY` |
| `MYSQL_SSL_KEY` | (opcional) | Ruta a la clave privada de cliente (mTLS). Exige definir también `MYSQL_SSL_CERT` |
| `MYSQL_SSL_REJECT_UNAUTHORIZED` | true | Solo el valor exacto `false` desactiva la verificación del certificado del servidor. Cualquier otro valor la mantiene activa |

MariaDB usa el mismo cliente mysql2; la configuración es idéntica.

### PostgreSQL

Tools: `postgres_query`, `postgres_catalog`. El argumento **`schema`** (no `database`) ajusta `search_path`. RDS suele exigir `DB_SSL=required` y `DB_SSL_CA` apuntando al bundle PEM de AWS. Si el puerto no es 5432, define `DB_ENGINE=postgres`.

Ejemplo `.env` Postgres:

```
DB_HOST=tu-instancia.region.rds.amazonaws.com
DB_PORT=5432
DB_USER=app_readonly
DB_PASSWORD=tu_password
DB_DATABASE=app
DB_SCHEMA=public
DB_ACCESS_MODE=readonly
DB_ALLOWED_DATABASES=public,reporting:ro
DB_SSL=required
DB_SSL_CA=C:/ruta/global-bundle.pem
```

**Idiomas:** [English](README.md) · [Español](README.es.md)

Ejemplo `.env`:

```
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=tu_password
MYSQL_DATABASE=mi_base
MYSQL_ACCESS_MODE=readonly
MYSQL_ALLOWED_DATABASES=
MYSQL_PII_COLUMNS=
```

## Uso en Cursor

### Sin clonar el repositorio (recomendado: global + `node`)

En Windows, `npx` suele abrir `cmd` y procesos Node de más en cada arranque del MCP. Instala una vez y apunta al entry del paquete:

```bash
npm install -g @eduartedev/mysql-mcp-server
npm root -g
```

Usa la ruta de `npm root -g` más `/@eduartedev/mysql-mcp-server/dist/index.js`. Configúralo **una sola vez** en **Cursor Settings** → **MCP** (global), no una copia en cada proyecto.

| SO | Ruta típica del entry |
|----|------------------------|
| Windows | `C:/Users/TU_USUARIO/AppData/Roaming/npm/node_modules/@eduartedev/mysql-mcp-server/dist/index.js` |
| macOS (Homebrew) | `/opt/homebrew/lib/node_modules/@eduartedev/mysql-mcp-server/dist/index.js` |
| Linux | `/usr/lib/node_modules/@eduartedev/mysql-mcp-server/dist/index.js` (o bajo `~/.nvm/...` con nvm) |

```json
{
  "mcpServers": {
    "mysql": {
      "command": "node",
      "args": [
        "/opt/homebrew/lib/node_modules/@eduartedev/mysql-mcp-server/dist/index.js"
      ],
      "env": {
        "MYSQL_HOST": "localhost",
        "MYSQL_USER": "root",
        "MYSQL_PASSWORD": "",
        "MYSQL_DATABASE": "tu_base",
        "MYSQL_ACCESS_MODE": "readonly",
        "MYSQL_ALLOWED_DATABASES": "",
        "MYSQL_PII_COLUMNS": ""
      }
    }
  }
}
```

Cambia `args` por la ruta de tu SO (o la de `npm root -g`). Reinicia Cursor o recarga MCP tras guardar. El proceso sale al cerrar stdin (cierra el pool); evita duplicar el mismo server por workspace.

**Prueba rápida (más coste):** `"command": "npx"` con `"args": ["-y", "@eduartedev/mysql-mcp-server"]` — solo para probar, no para uso diario.

### Desarrollo local (clonando el repo)

1. **Compilar** (opcional si usas `tsx` en el paso 2):

   ```bash
   npm run build
   ```

2. **Añadir el MCP** en la configuración de Cursor:
   - Abre **Cursor Settings** → **MCP** (o el archivo de configuración MCP que uses).
   - Añade un servidor con **stdio**, por ejemplo:

   **Opción A – con tsx (sin compilar):**

   ```json
   {
     "mcpServers": {
       "mysql": {
         "command": "npx",
         "args": ["tsx", "c:/laragon/www/mysql-mcp-serve/src/index.ts"],
         "env": {
           "MYSQL_HOST": "localhost",
           "MYSQL_USER": "root",
           "MYSQL_PASSWORD": "",
           "MYSQL_DATABASE": "tu_base",
           "MYSQL_ACCESS_MODE": "readonly",
           "MYSQL_ALLOWED_DATABASES": "",
           "MYSQL_PII_COLUMNS": "dni"
         }
       }
     }
   }
   ```

   **Opción B – con build (node):**

   ```json
   {
     "mcpServers": {
       "mysql": {
         "command": "node",
         "args": ["c:/laragon/www/mysql-mcp-serve/dist/index.js"],
         "env": {
           "MYSQL_HOST": "localhost",
           "MYSQL_USER": "root",
           "MYSQL_PASSWORD": "",
           "MYSQL_DATABASE": "tu_base",
           "MYSQL_ACCESS_MODE": "readonly",
           "MYSQL_ALLOWED_DATABASES": "",
           "MYSQL_PII_COLUMNS": "dni"
         }
       }
     }
   }
   ```

   Ajusta la ruta (`c:/laragon/www/mysql-mcp-serve`) a la ruta real del proyecto en tu máquina.

3. Reinicia Cursor o recarga MCP para que detecte el servidor. `MYSQL_ACCESS_MODE`, `MYSQL_ALLOWED_DATABASES` y `MYSQL_PII_COLUMNS` se leen al arrancar: un cambio posterior no aplica hasta ese reinicio.

## Herramienta disponible

Según el motor activo:

- **mysql_query** / **mysql_catalog** (MySQL/MariaDB)
- **postgres_query** / **postgres_catalog** (PostgreSQL)

### mysql_query
  - `query`: texto de la consulta.
  - `database`: (opcional) nombre de la base a usar; si no se indica, se usa `MYSQL_DATABASE`.
  - `limit`: (opcional) filas por página, por defecto 20, máximo 100.
  - `offset`: (opcional) filas a saltar antes de la página, por defecto 0, máximo 100000.
  - `response_format`: (opcional) `markdown` (por defecto) o `json`.
- **mysql_catalog**: lee la definición de vistas, triggers, funciones y procedimientos desde `information_schema`.
  - `kind`: `view`, `trigger`, `function` o `procedure`.
  - `name`: (opcional) nombre del objeto; solo letras, números y guion bajo. Si falta, lista todos los objetos de ese tipo. El servidor lo envía como parámetro, no lo escribe en el SQL.
  - `database`: (opcional) base a consultar; debe estar permitida por `MYSQL_ALLOWED_DATABASES`. Si no se indica, se usa `MYSQL_DATABASE`.
  - `limit`, `offset` y `response_format`: igual que en `mysql_query`.

Un `SELECT` sin `LIMIT` propio se ejecuta con `LIMIT offset, count`. Si la consulta ya trae `LIMIT`, termina en un comentario de línea, o usa `FOR UPDATE` / `LOCK IN SHARE MODE`, MySQL devuelve como mucho `offset + limit + 1` filas y la página se corta aquí. El resto de comandos se pagina en memoria.

Campos estructurados de la respuesta (`structuredContent`):

| Campo | Descripción |
|-------|-------------|
| `totalCount` | En un `SELECT` con el `LIMIT` añadido aquí, el offset más las filas que devolvió MySQL (incluye una de más si hay otra página). En el resto, las filas devueltas antes de cortar la página |
| `count` | Filas de esta página |
| `offset` | Offset aplicado |
| `limit` | Límite aplicado |
| `hasMore` | `true` si quedan filas después de esta página |
| `nextOffset` | Offset de la siguiente página, o `null` si no hay más |
| `truncated` | `true` si el texto superó los 25000 caracteres y se cortó |
| `rows` | Filas de la página (objetos planos) |

Una respuesta de texto de más de 25000 caracteres se corta y se marca como `truncated`.

### Comandos permitidos

| Tipo | Comandos |
|------|----------|
| Lectura | `SELECT`, `WITH`, `SHOW`, `DESCRIBE` / `DESC`, `EXPLAIN`, `ANALYZE`, `CHECK`, `CHECKSUM` |
| Escritura | `INSERT` · `UPDATE` / `DELETE` (requieren `WHERE`) |

Ejemplos de `SHOW` permitidos: `SHOW TABLES`, `SHOW DATABASES`, `SHOW COLUMNS`, `SHOW INDEX`, `SHOW CREATE TABLE`, `SHOW TABLE STATUS`, `SHOW STATUS`, `SHOW CHARACTER SET`, `SHOW COLLATION`, `SHOW ENGINES`, `SHOW WARNINGS`, `SHOW ERRORS`, `SHOW OPEN TABLES`, `SHOW TRIGGERS`, `SHOW FUNCTION STATUS`, `SHOW PROCEDURE STATUS`, `SHOW CREATE VIEW`, `SHOW CREATE TRIGGER`, `SHOW CREATE FUNCTION`, `SHOW CREATE PROCEDURE`.

### Restricciones de seguridad

- El servidor es de solo lectura por defecto. Las escrituras (`INSERT`, `UPDATE`, `DELETE`) requieren `MYSQL_ACCESS_MODE=readwrite`; el valor se lee al arrancar, así que cambiarlo exige reiniciar el MCP.
- Una base marcada `:ro` en `MYSQL_ALLOWED_DATABASES` rechaza las escrituras incluso con `MYSQL_ACCESS_MODE=readwrite`. Eso incluye un nombre calificado (`analytics.tabla`) escrito desde otra base. Marcar una base como `:rw` no anula un proceso de solo lectura. La lista se lee al arrancar.
- Un nombre calificado (`otra_base.tabla`, con espacios, comillas invertidas o comillas dobles) se comprueba contra `MYSQL_ALLOWED_DATABASES`. También `SHOW CREATE`, `DESCRIBE`, `SHOW TABLES FROM`, `ANALYZE TABLE`, `CHECK TABLE` y `CHECKSUM TABLE`.
- `mysql_catalog` solo lee `information_schema`. No ejecuta `CALL` ni `CREATE`. El nombre del objeto no se concatena en el SQL.
- Las columnas `email`, `correo`, `phone`, `telefono`, `password`, `contrasena`, `ssn`, `nss` y `token`, más las de `MYSQL_PII_COLUMNS`, se devuelven como `***`. Eso aplica al texto y a `structuredContent`. Una columna como `notes` no se inspecciona, aunque el texto parezca un correo.
- Con las escrituras activadas, `UPDATE` y `DELETE` **deben** incluir una cláusula `WHERE`.
- Se rechazan `WHERE` siempre verdaderos (`WHERE 1=1`, `WHERE (1=1)`, `WHERE TRUE`, `WHERE 1`, `WHERE 'a'='a'`, `OR 1=1`). Antes de `UPDATE` o `DELETE`, la conexión activa `sql_safe_updates`.
- No se permiten múltiples sentencias en una sola consulta.
- Se bloquean comandos destructivos: `DROP`, `TRUNCATE`, `ALTER`, `CREATE`, `REPLACE`, `RENAME`, `GRANT`, `REVOKE`, `LOAD DATA`, `FLUSH`, `RESET`, `PREPARE`, etc.
- Se bloquean variantes sensibles de `SHOW`: `SHOW GRANTS`, `SHOW VARIABLES`, `SHOW PROCESSLIST`, `SHOW MASTER/SLAVE/REPLICA STATUS`, `SHOW BINARY LOGS`, etc.
- Se bloquean funciones peligrosas: `SLEEP()`, `BENCHMARK()`, `LOAD_FILE()`, `INTO OUTFILE`, `INTO DUMPFILE`.

## Plugin de Cursor (Marketplace y cursor.directory)

El repo incluye manifiestos de plugin (`.cursor-plugin/`, `mcp.json`, `.mcp.json`, `skills/`). Guía paso a paso: [PUBLISHING.es.md](PUBLISHING.es.md).

- **cursor.directory:** [enviar plugin](https://cursor.directory/plugins/new?type=mcp_server) con la URL de GitHub.
- **Cursor Marketplace:** [marketplace/publish](https://cursor.com/marketplace/publish) (revisión manual).
- **Instalación rápida:** [Add to Cursor](https://cursor.com/install-mcp?name=mysql-mcp-server&config=eyJtY3BTZXJ2ZXJzIjp7Im15c3FsLW1jcC1zZXJ2ZXIiOnsiY29tbWFuZCI6Im5weCIsImFyZ3MiOlsiLXkiLCJAZWR1YXJ0ZWRldi9teXNxbC1tY3Atc2VydmVyIl0sImVudiI6eyJEQl9IT1NUIjoibG9jYWxob3N0IiwiREJfQUNDRVNTX01PREUiOiJyZWFkb25seSJ9fX19) (configura `DB_USER` / `DB_DATABASE` / contraseña en Cursor tras instalar).

## Comandos del proyecto

| Comando         | Descripción                    |
|-----------------|--------------------------------|
| `npm install`   | Instalar dependencias          |
| `npm run build` | Compilar TypeScript            |
| `npm start`     | Ejecutar (usa `dist/`)         |
| `npm run dev`   | Ejecutar con tsx (sin build)   |
| `npm test`      | Ejecutar tests unitarios       |

## Licencia

MIT
