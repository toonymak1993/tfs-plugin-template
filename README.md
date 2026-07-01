# Tools for Steam Plugin Template

This repository is the recommended starting point for a Tools for Steam community plugin.

The plugin SDK is controller-first and capability based. Your plugin only receives the permissions declared in `tfs-plugin.json`.

## Files

- `tfs-plugin.json`: plugin manifest.
- `dist/index.js`: frontend entry point loaded by Tools for Steam.
- `assets/preview.svg`: required store preview image.
- `scripts/package.ps1`: creates an installable zip package.

## Build A Plugin

1. Fork this repository.
2. Rename the plugin id, name, version, and description in `tfs-plugin.json`.
3. Edit `dist/index.js`.
4. Replace `assets/preview.svg` with your own preview image.
5. Package the plugin:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\package.ps1
```

The zip is written to `packages/<plugin-id>.zip`.

## Manifest

```json
{
  "id": "my-plugin",
  "name": "My Plugin",
  "version": "1.0.0",
  "sdkVersion": "1.0.0",
  "entryPoint": "dist/index.js",
  "permissions": ["frontend"]
}
```

Use the smallest permission set possible:

- `frontend`: visible Quick Access UI.
- `storage`: public per-plugin JSON settings.
- `secrets`: write-only tokens or passwords.
- `network`: HTTP/HTTPS requests through the Tools for Steam core proxy.

## Submit To The Store

Submit plugins through the official database repository:

https://github.com/toonymak1993/tfs-plugin-database

Your catalog entry must include a package URL, SHA-256 hash, and at least one image. Store entries without images are not listed.
