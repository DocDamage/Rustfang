param(
  [ValidateSet('Prepare', 'Audition', 'Render', 'Stage', 'Publish')][string]$Phase = 'Render',
  [string]$Work,
  [switch]$Install,
  [switch]$RetryFailed,
  [ValidateSet('base', 'base-small')][string]$Model = 'base',
  [ValidateRange(1, 4)][int]$Takes = 2,
  [string]$KeyPrefix
)
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '../..')
if ($Work) { $env:RUSTFANG_VOICE_WORK = [IO.Path]::GetFullPath($Work) }
if (!$env:RUSTFANG_VOICE_WORK) { $env:RUSTFANG_VOICE_WORK = Join-Path (Get-Location) '.voice-work' }
if ($Install) { & (Join-Path $PSScriptRoot 'setup.ps1') -Work $env:RUSTFANG_VOICE_WORK }
$parameters = @('tools/voice/run_all.py', '--phase', $Phase.ToLowerInvariant(), '--model', $Model, '--takes', $Takes)
if ($KeyPrefix) { $parameters += @('--key-prefix', $KeyPrefix) }
if ($RetryFailed) { $parameters += '--retry-failed' }
$env:HF_HUB_OFFLINE = '1'
$env:TRANSFORMERS_OFFLINE = '1'
$env:HF_HUB_DISABLE_TELEMETRY = '1'
$env:DO_NOT_TRACK = '1'
$env:PYTHONDONTWRITEBYTECODE = '1'
$env:PYTHONUTF8 = '1'
$env:HF_HOME = Join-Path $env:RUSTFANG_VOICE_WORK 'hf'
$python = Get-ChildItem (Join-Path $env:RUSTFANG_VOICE_WORK 'python/*/python.exe') |
  Select-Object -First 1 -ExpandProperty FullName
if (!$python) { throw 'Install the isolated Rustfang voice environment first' }
& $python @parameters
if ($LASTEXITCODE -ne 0) { throw 'Voice phase incomplete. See the private run report.' }
