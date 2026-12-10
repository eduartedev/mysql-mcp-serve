# Instrucciones para agentes — setup MCP (bajo consumo)

Cuando el usuario pida conectar MySQL/MariaDB/PostgreSQL vía este MCP, sigue este orden. Objetivo: **un solo proceso Node**, sin `npx` ni copias por proyecto.

## 1) Preferir config global

- Una sola entrada en **Cursor Settings → MCP** (global).
- **No** duplicar el mismo server en `mcp.json` de cada workspace (multiplica procesos).

## 2) Instalar el paquete (una vez en la máquina)

```bash
npm install -g @eduartedev/mysql-mcp-server
npm root -g
```

Entry del server:

`<salida de npm root -g>/@eduartedev/mysql-mcp-server/dist/index.js`

Rutas típicas (siempre confirma con `npm root -g`):

| SO | Ejemplo de `args[0]` |
|----|----------------------|
| Windows (npm default) | `C:/Users/YOU/AppData/Roaming/npm/node_modules/@eduartedev/mysql-mcp-server/dist/index.js` |
| Windows (devkit/Laragon) | `E:/devkit/bin/node/node_modules/@eduartedev/mysql-mcp-server/dist/index.js` |
| macOS (Homebrew) | `/opt/homebrew/lib/node_modules/@eduartedev/mysql-mcp-server/dist/index.js` |
| Linux (sistema) | `/usr/lib/node_modules/@eduartedev/mysql-mcp-server/dist/index.js` |
| Linux/macOS (nvm) | `/home/YOU/.nvm/versions/node/v22.0.0/lib/node_modules/@eduartedev/mysql-mcp-server/dist/index.js` |

## 3) JSON recomendado (rendimiento)

### Windows

```json
{
  "mcpServers": {
    "database": {
      "command": "node",
      "args": [
        "C:/Users/YOU/AppData/Roaming/npm/node_modules/@eduartedev/mysql-mcp-server/dist/index.js"
      ],
      "env": {
        "DB_ENGINE": "mysql",
        "DB_HOST": "localhost",
        "DB_PORT": "3306",
        "DB_USER": "app",
        "DB_PASSWORD": "",
        "DB_DATABASE": "tienda",
        "DB_ACCESS_MODE": "readonly",
        "DB_ALLOWED_DATABASES": "tienda",
        "DB_PII_COLUMNS": ""
      }
    }
  }
}
```

### macOS / Linux

```json
{
  "mcpServers": {
    "database": {
      "command": "node",
      "args": [
        "/opt/homebrew/lib/node_modules/@eduartedev/mysql-mcp-server/dist/index.js"
      ],
      "env": {
        "DB_ENGINE": "mysql",
        "DB_HOST": "localhost",
        "DB_PORT": "3306",
        "DB_USER": "app",
        "DB_PASSWORD": "",
        "DB_DATABASE": "tienda",
        "DB_ACCESS_MODE": "readonly",
        "DB_ALLOWED_DATABASES": "tienda",
        "DB_PII_COLUMNS": ""
      }
    }
  }
}
```

En Linux de sistema suele ser `/usr/lib/node_modules/...`; con nvm, la ruta bajo `~/.nvm/versions/node/...`. Sustituye `args` por el path real. No inventes contraseñas: pídelas o usa `.env` / variables del cliente.

## 4) Evitar

| Evitar | Por qué |
|--------|---------|
| `"command": "npx"` + `-y` | Extra Node (y en Windows también `cmd`) por arranque |
| MCP idéntico en muchos proyectos | Una instancia por workspace |
| `DB_ACCESS_MODE=readwrite` sin pedirlo | Riesgo de escritura |

`npx -y @eduartedev/mysql-mcp-server` solo si el usuario quiere una **prueba de un uso**.

## 5) Tras guardar

1. Decir al usuario: reiniciar Cursor o recargar MCP.
2. Probar con una query de lectura (`SHOW TABLES` / `SELECT 1`).
3. Si hay muchos procesos `node` (o `cmd` en Windows) huérfanos: quitar configs `npx` duplicadas y dejar solo el bloque `node` global.

## 6) Comportamiento del proceso (≥ 1.2.1)

Al cerrar el cliente (stdin), el server cierra el pool y sale. Eso reduce procesos colgados tras reload; **no** sustituye usar `node` en lugar de `npx`.

## 7) Flujo de trabajo SQL

Después del setup: discovery → query paginada → writes solo con confirmación. Ver `query-workflows.md`.
