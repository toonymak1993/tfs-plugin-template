[CmdletBinding()]
param(
    [string]$OutputDirectory = ""
)

$ErrorActionPreference = "Stop"
$repositoryRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$pluginRoot = Join-Path $repositoryRoot "plugin"
$manifest = Get-Content -LiteralPath (Join-Path $pluginRoot "tfs-plugin.json") -Raw | ConvertFrom-Json

if ([string]::IsNullOrWhiteSpace($OutputDirectory)) {
    $OutputDirectory = Join-Path $repositoryRoot "packages"
}

New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
$packagePath = Join-Path ([System.IO.Path]::GetFullPath($OutputDirectory)) "$($manifest.id)-$($manifest.version).zip"
& (Join-Path $PSScriptRoot "tfs-plugin.ps1") pack $pluginRoot -OutputPath $packagePath
