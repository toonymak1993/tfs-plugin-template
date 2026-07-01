param(
    [string]$OutputDirectory = ""
)

$ErrorActionPreference = "Stop"

$repositoryRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$manifestPath = Join-Path $repositoryRoot "tfs-plugin.json"
if (-not (Test-Path -LiteralPath $manifestPath)) {
    throw "Manifest not found: $manifestPath"
}

$manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
if ([string]::IsNullOrWhiteSpace($manifest.id)) {
    throw "Manifest id is required."
}

if ([string]::IsNullOrWhiteSpace($OutputDirectory)) {
    $OutputDirectory = Join-Path $repositoryRoot "packages"
}

$stagingRoot = Join-Path $repositoryRoot ".package-tmp"
$packagePath = Join-Path $OutputDirectory "$($manifest.id).zip"

if (Test-Path -LiteralPath $stagingRoot) {
    Remove-Item -LiteralPath $stagingRoot -Recurse -Force
}

New-Item -ItemType Directory -Force -Path $stagingRoot, $OutputDirectory | Out-Null
Copy-Item -LiteralPath $manifestPath -Destination (Join-Path $stagingRoot "tfs-plugin.json") -Force
Copy-Item -LiteralPath (Join-Path $repositoryRoot "dist") -Destination (Join-Path $stagingRoot "dist") -Recurse -Force
Copy-Item -LiteralPath (Join-Path $repositoryRoot "assets") -Destination (Join-Path $stagingRoot "assets") -Recurse -Force

if (Test-Path -LiteralPath $packagePath) {
    Remove-Item -LiteralPath $packagePath -Force
}

Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($stagingRoot, $packagePath)
Remove-Item -LiteralPath $stagingRoot -Recurse -Force

$hash = Get-FileHash -LiteralPath $packagePath -Algorithm SHA256
[pscustomobject]@{
    PackagePath = $packagePath
    Sha256 = $hash.Hash
}
