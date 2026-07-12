# SDK 1.0 Capability Map

Start with `frontend`, then add only the permissions needed by the plugin. Catalog permissions must match `tfs-plugin.json` exactly.

| Permission | SDK surface | Typical use |
|---|---|---|
| `frontend` | `sdk.ui`, `sdk.lifecycle`, `sdk.hasPermission` | Controller screens and cleanup |
| `storage` | `sdk.storage` | Public JSON settings |
| `secrets` | `sdk.secrets` | Write-only API tokens and passwords |
| `network` | `sdk.network` | HTTP/HTTPS restricted by `networkHosts` |
| `files` | `sdk.files` | Sandboxed plugin files and caches |
| `notifications` | `sdk.notifications` | Rate-limited in-Steam notices |
| `logging` | `sdk.log` | Bounded structured diagnostics |
| `native.audio` | `sdk.audio` | Playback, capture, volume, and mixer state |
| `native.processes` | `sdk.processes` | Visible windows and activation |
| `native.display` | `sdk.display` | Display, resolution, and refresh-rate modes |
| `native.themes` | `sdk.themes` | CSSLoader themes, profiles, and presets |
| `native.artwork` | `sdk.artwork` | Steam artwork search and application |
| `native.app-start` | `sdk.appStart` | Curated Windows app launch entries |
| `native.store-sync` | `sdk.storeSync` | Launcher discovery and Steam shortcut sync |
| `native.automation` | `sdk.automation` | Reviewed TFS automations |
| `native.performance` | `sdk.performance` | FPS, frametime, CPU/memory, overlay control |
| `native.power` | `sdk.power` | Confirmed Steam, sleep, restart, and shutdown actions |
| `native.full-trust` | `sdk.backend`, `sdk.system`, `sdk.filesystem`, `sdk.steam` | Native backends and unrestricted Windows/Steam access |

## Network plugin manifest

```json
{
  "permissions": ["frontend", "storage", "secrets", "network"],
  "networkHosts": ["api.example.com", "*.services.example.com"]
}
```

Use `"<local>"` only for a reviewed LAN integration. Secret values remain unreadable to normal frontend code; pass `authorizationSecretKey` to the network bridge when the Core should add an authorization header.

## Sandboxed service plugin manifest

```json
{
  "permissions": ["frontend", "files", "notifications", "logging"]
}
```

This is enough for private caches, exports, Xbox-safe status notices, structured logs, timers, and change-only event polling without full Windows access.

## Native gaming plugin manifest

```json
{
  "permissions": [
    "frontend",
    "native.audio",
    "native.display",
    "native.performance"
  ]
}
```

Native permissions are independent. A performance widget does not need artwork or power access unless it actually uses those APIs.

## Full-trust manifest

```json
{
  "permissions": ["frontend", "native.full-trust"],
  "backend": {
    "entryPoint": "backend/plugin.exe",
    "runtime": "executable",
    "autoStart": true,
    "createNoWindow": true
  }
}
```

Use [`full-trust/`](full-trust/) for a runnable PowerShell example. A self-contained executable can be written in C++, Rust, Go, .NET, or another language. Python and Node scripts are supported when the requested runtime is available.

The canonical method signatures and response models are in [`../tfs-plugin-sdk.d.ts`](../tfs-plugin-sdk.d.ts), with runnable snippets for every surface in [`../DEVELOPER_GUIDE.md`](../DEVELOPER_GUIDE.md).
