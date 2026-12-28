param([string]$Work)
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '../..')
if ($Work) { $env:RUSTFANG_VOICE_WORK = [IO.Path]::GetFullPath($Work) }
if (!$env:RUSTFANG_VOICE_WORK) { $env:RUSTFANG_VOICE_WORK = Join-Path (Get-Location) '.voice-work' }
if (!(Get-Command uv -ErrorAction SilentlyContinue)) { throw 'uv is required to install isolated Python 3.12' }
$env:UV_CACHE_DIR = Join-Path $env:RUSTFANG_VOICE_WORK 'uv-cache'
$env:UV_PYTHON_INSTALL_DIR = Join-Path $env:RUSTFANG_VOICE_WORK 'python'
$env:PIP_CACHE_DIR = Join-Path $env:RUSTFANG_VOICE_WORK 'pip-cache'
$env:HF_HOME = Join-Path $env:RUSTFANG_VOICE_WORK 'hf'
$env:HF_HUB_DISABLE_TELEMETRY = '1'
$env:PYTHONUTF8 = '1'
uv python install 3.12 --no-bin
if ($LASTEXITCODE -ne 0) { throw 'Isolated Python installation failed' }
$python = Get-ChildItem (Join-Path $env:UV_PYTHON_INSTALL_DIR '*/python.exe') |
  Select-Object -First 1 -ExpandProperty FullName
if (!$python) { throw 'Cannot find isolated Python 3.12' }
& $python tools/voice/bootstrap.py
if ($LASTEXITCODE -ne 0) { throw 'Voice bootstrap failed' }
