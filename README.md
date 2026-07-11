# Tools for Steam Plugin Template

This is the complete starter kit for the public **Tools for Steam Plugin SDK 1.0.0**. It supports small controller widgets, network integrations, private storage, native gaming bridges, and Decky-style full-trust backends without changing TFS Core.

## Start here

1. Fork or use this repository as a template.
2. Rename the plugin in [`plugin/tfs-plugin.json`](plugin/tfs-plugin.json).
3. Build the controller UI in [`plugin/dist/index.js`](plugin/dist/index.js).
4. Replace [`plugin/assets/preview.svg`](plugin/assets/preview.svg).
5. Validate, sideload, and package:

```powershell
.\scripts\tfs-plugin.ps1 validate .\plugin
.\scripts\tfs-plugin.ps1 sideload .\plugin
.\scripts\tfs-plugin.ps1 pack .\plugin -OutputPath .\packages\my-plugin.zip
```

Open `Tools for Steam > Store`, press **Refresh**, install the local Community entry, and test it using only a controller.

## Pick the right starting point

| Need | Start with |
|---|---|
| Controller screen or widget | [`plugin/`](plugin/) |
| Settings, secrets, REST APIs, private files, notices, logs | [`plugin/`](plugin/) plus the matching permissions |
| Audio, displays, processes, themes, artwork, launchers, performance, or power | [`plugin/`](plugin/) plus one or more `native.*` permissions |
| C++, Rust, Go, .NET, PowerShell, Python, Node, registry, arbitrary files, hardware, or Steam-surface injection | [`examples/full-trust/`](examples/full-trust/) |

The normal starter deliberately requests only `frontend`. Copy the capabilities your plugin actually needs; do not publish a plugin that asks for every permission without using it.

## What is included

- [`QUICKSTART.md`](QUICKSTART.md): first plugin, sideload, and Store workflow.
- [`DEVELOPER_GUIDE.md`](DEVELOPER_GUIDE.md): full API guide for every SDK capability.
- [`examples/CAPABILITIES.md`](examples/CAPABILITIES.md): permission-to-API map and copy-ready manifest examples.
- [`examples/full-trust/`](examples/full-trust/): working managed backend, JSON-RPC, native command, and unrestricted filesystem example.
- [`tfs-plugin-sdk.d.ts`](tfs-plugin-sdk.d.ts): editor and TypeScript declarations for the complete SDK.
- [`schemas/tfs-plugin.schema.json`](schemas/tfs-plugin.schema.json): package manifest schema.
- [`schemas/tfs-catalog.schema.json`](schemas/tfs-catalog.schema.json): Store catalog schema.
- [`scripts/tfs-plugin.ps1`](scripts/tfs-plugin.ps1): official scaffold, validation, packaging, and sideload CLI.
- [`SUBMITTING.md`](SUBMITTING.md): official Store submission checklist.
- [`.github/workflows/validate.yml`](.github/workflows/validate.yml): CI validation for both starter variants.

## SDK model

Register synchronously and return a controller-friendly screen synchronously:

```js
window.TfsPluginSdk.register(manifest, (sdk) => ({
  createScreen(context) {
    return sdk.ui.createScreenModel({
      title: manifest.name,
      slots: [
        sdk.ui.createCommandSlot("Run", "Perform an action.", async () => {
          await sdk.log.info("Action completed");
          context.refresh();
        }),
      ],
    });
  },
}));
```

Async work belongs in commands or lifecycle-owned background work. The SDK provides:

- `sdk.ui`, `sdk.storage`, `sdk.secrets`, `sdk.network`, `sdk.files`, `sdk.notifications`, `sdk.log`, `sdk.lifecycle`, and `sdk.events`;
- native bridges for audio, windows/processes, displays, themes, artwork, App Start, Store Sync, automation, performance, and power;
- `sdk.backend`, `sdk.system`, `sdk.filesystem`, and `sdk.steam` for declared `native.full-trust` plugins.

Full trust is intentionally powerful. It runs with the current Windows user's authority and is a trust disclosure, not a hostile-code sandbox.

## Xbox Mode requirements

Every release should be usable without Explorer, a taskbar, keyboard, or mouse. Test controller focus, `A` activation, `B` navigation, 1280x720 through 4K layouts, offline behavior, reload cleanup, and backend shutdown on update/uninstall.

## Publish to the Store

Increment the plugin version, build the ZIP, and submit its metadata and SHA-256 to [tfs-plugin-database](https://github.com/toonymak1993/tfs-plugin-database). Catalog `sdkVersion`, `permissions`, and `networkHosts` must match the packaged manifest exactly.

See [`SUBMITTING.md`](SUBMITTING.md) for the complete review checklist.
