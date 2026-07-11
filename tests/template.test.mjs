import assert from "node:assert/strict";
import { readdir, readFile, stat } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

async function loadTemplate(directory) {
  const manifest = JSON.parse(await readFile(new URL(`../${directory}/tfs-plugin.json`, import.meta.url), "utf8"));
  const source = await readFile(new URL(`../${directory}/dist/index.js`, import.meta.url), "utf8");
  const registrations = [];
  const sdk = {
    ui: {
      createScreenModel: (model) => model,
      createCommandSlot: (title, description, run, options = {}) => ({ title, description, run, ...options }),
    },
  };
  const window = {
    TfsPluginSdk: {
      register(runtimeManifest, setup) {
        registrations.push({ manifest: runtimeManifest, definition: setup(sdk) });
      },
    },
  };

  vm.runInNewContext(source, { window, console });
  assert.equal(registrations.length, 1);
  return { manifest, registration: registrations[0], source };
}

test("minimal starter uses the SDK 1.0 registration contract", async () => {
  const { manifest, registration, source } = await loadTemplate("plugin");

  assert.equal(manifest.sdkVersion, "1.0.0");
  assert.deepEqual(manifest.permissions, ["frontend"]);
  assert.equal(registration.manifest.id, manifest.id);
  assert.equal(registration.manifest.version, manifest.version);
  assert.equal(typeof registration.definition.createScreen, "function");
  assert.doesNotMatch(source, /ToolsForSteamCommunityPlugins\s*\??=/);
});

test("full-trust starter declares and registers its managed backend", async () => {
  const { manifest, registration } = await loadTemplate("examples/full-trust");

  assert.ok(manifest.permissions.includes("native.full-trust"));
  assert.equal(manifest.backend.entryPoint, "backend/plugin.ps1");
  assert.equal(manifest.backend.runtime, "powershell");
  assert.equal(manifest.backend.autoStart, true);
  assert.equal(registration.manifest.backend.entryPoint, manifest.backend.entryPoint);
  assert.equal(typeof registration.definition.createScreen, "function");
});

test("developer documentation has no broken local links", async () => {
  const repositoryRoot = new URL("../", import.meta.url);
  const markdownFiles = await findMarkdownFiles(repositoryRoot);

  for (const file of markdownFiles) {
    const source = await readFile(file, "utf8");
    const linkPattern = /\]\((?!https?:\/\/|mailto:|#)([^)#]+)(?:#[^)]+)?\)/g;
    for (const match of source.matchAll(linkPattern)) {
      const target = decodeURIComponent(match[1]);
      await assert.doesNotReject(
        stat(new URL(target, file)),
        `broken local link ${target} in ${file.pathname}`,
      );
    }
  }
});

async function findMarkdownFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "packages" || entry.name === "node_modules") {
      continue;
    }
    const child = new URL(`${entry.name}${entry.isDirectory() ? "/" : ""}`, directory);
    if (entry.isDirectory()) {
      files.push(...await findMarkdownFiles(child));
    } else if (entry.name.endsWith(".md")) {
      files.push(child);
    }
  }
  return files;
}
