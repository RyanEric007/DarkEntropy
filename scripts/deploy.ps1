param([Parameter(Mandatory)][ValidateRange(1,2147483647)][int]$Version,[switch]$Rollback)
$ErrorActionPreference = 'Stop'
Push-Location (Join-Path $PSScriptRoot '..')
try {
    $action = if ($Rollback) { 'rollback' } else { 'deploy' }
    npm run release -- $action $Version
    if ($LASTEXITCODE -ne 0) { throw "Release failed with exit code $LASTEXITCODE" }
} finally { Pop-Location }
