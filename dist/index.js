(function () {
  const manifest = {
    id: "my-plugin",
    name: "My Plugin",
    version: "1.0.0",
  };

  const sdk = window.TfsPluginSdk.create(manifest);

  window.ToolsForSteamCommunityPlugins ??= {};
  window.ToolsForSteamCommunityPlugins[manifest.id] = {
    manifest,
    createScreen(context) {
      return sdk.ui.createScreenModel({
        title: manifest.name,
        subtitle: "Community Plugin",
        slots: [
          sdk.ui.createCommandSlot(
            "Refresh",
            "Redraw this plugin screen.",
            () => {
              context.refresh();
            },
          ),
        ],
      });
    },
  };
})();
