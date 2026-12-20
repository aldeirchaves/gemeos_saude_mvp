param(
    [Parameter(Mandatory = $true)]
    [ValidateSet('up', 'dev', 'down', 'status', 'logs', 'config', 'migrate', 'doctor', 'verificar-banco')]
    [string]$Action
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$composePath = Join-Path $repoRoot 'infra/docker/compose.yml'
$envPath = Join-Path $repoRoot 'infra/docker/.env'
$examplePath = Join-Path $repoRoot 'infra/docker/.env.example'
$devComposePath = Join-Path $repoRoot 'infra/docker/compose.dev.yml'

try {
    if (!(Get-Command docker -ErrorAction SilentlyContinue)) {
        throw 'Docker nao encontrado. Instale Docker com Compose v2 e inicie o daemon.'
    }
    & docker compose version *> $null
    if ($LASTEXITCODE -ne 0) { throw 'Docker Compose v2 ou superior e necessario.' }

    if (!(Test-Path -LiteralPath $envPath)) {
        if ($Action -eq 'doctor' -or $Action -eq 'config') {
            $envPath = $examplePath
        } elseif ($Action -ne 'up' -and $Action -ne 'dev') {
            throw 'Ambiente nao preparado. Execute subir.bat primeiro.'
        } else {
        $randomBytes = New-Object byte[] 24
        $generator = [System.Security.Cryptography.RandomNumberGenerator]::Create()
        try { $generator.GetBytes($randomBytes) } finally { $generator.Dispose() }
        $password = ([System.BitConverter]::ToString($randomBytes)).Replace('-', '').ToLowerInvariant()
        $content = [System.IO.File]::ReadAllText($examplePath).Replace('troque-esta-senha-ficticia', $password)
        # CreateNew evita sobrescrever uma configuracao criada em outra execucao.
        $stream = [System.IO.File]::Open($envPath, [System.IO.FileMode]::CreateNew)
        try {
            $bytes = (New-Object System.Text.UTF8Encoding $false).GetBytes($content)
            $stream.Write($bytes, 0, $bytes.Length)
        } finally { $stream.Dispose() }
        Write-Host 'Configuracao local criada em infra/docker/.env; senha nao exibida.'
        }
    }

    $composeArgs = @('compose', '--env-file', $envPath, '-f', $composePath)
    if ($Action -eq 'dev') { $composeArgs += @('-f', $devComposePath) }
    & docker @composeArgs config --quiet
    if ($LASTEXITCODE -ne 0) { throw 'Configuracao Docker invalida. Confira infra/docker/.env.' }

    if ($Action -eq 'doctor' -or $Action -eq 'up' -or $Action -eq 'dev') {
        & docker info --format '{{.ServerVersion}}' *> $null
        if ($LASTEXITCODE -ne 0) { throw 'Docker indisponivel. Inicie o daemon e confira as permissoes.' }
        # Configuração é lida em memória; não imprimir JSON porque contém credenciais.
        $configJson = & docker @composeArgs config --format json
        if ($LASTEXITCODE -ne 0) { throw 'Nao foi possivel validar a porta local.' }
        $config = $configJson | ConvertFrom-Json
        $webPort = [int]$config.services.web.ports[0].published
        $ownWeb = & docker ps -q --filter 'label=com.docker.compose.project=gemeos-saude' --filter 'label=com.docker.compose.service=web' --filter "publish=$webPort"
        if ($LASTEXITCODE -ne 0) { throw 'Nao foi possivel consultar os containers locais.' }
        if (!$ownWeb) {
            $listener = New-Object System.Net.Sockets.TcpListener ([System.Net.IPAddress]::Loopback), $webPort
            try { $listener.Start() }
            catch { throw "Porta local $webPort ocupada. Ajuste WEB_PORT em infra/docker/.env." }
            finally { $listener.Stop() }
        }
        if ($Action -eq 'doctor') {
            Write-Host "Docker e Compose acessiveis; configuracao valida; porta $webPort livre ou usada pelo proprio ambiente."
            exit 0
        }
    }

    switch ($Action) {
        'up'      { $actionArgs = @('up', '-d', '--build', '--wait', '--wait-timeout', '180') }
        'dev'     { $actionArgs = @('up', '-d', '--build', '--wait', '--wait-timeout', '180') }
        'down'    { $actionArgs = @('down') }
        'status'  { $actionArgs = @('ps', '-a') }
        'logs'    { $actionArgs = @('logs', '--tail', '80') }
        'config'  { $actionArgs = @('config', '--quiet') }
        'migrate' { $actionArgs = @('run', '--rm', 'migrate') }
        # Somente leitura: envia scripts/sql/verificar-autocadastro.sql ao psql do contêiner db.
        'verificar-banco' { $actionArgs = @('exec', '-T', 'db', 'sh', '-c', 'psql -X -q -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"') }
    }
    if ($Action -eq 'verificar-banco') {
        Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot 'sql/verificar-autocadastro.sql') | & docker @composeArgs @actionArgs
    } else {
        & docker @composeArgs @actionArgs
    }
    if ($LASTEXITCODE -ne 0) {
        throw 'Operacao falhou. Confira o Docker e execute scripts\docker.bat logs. Containers parciais podem permanecer; use descer.bat para parar.'
    }
    if ($Action -eq 'up' -or $Action -eq 'dev') {
        Write-Host 'Ambiente pronto. Abra http://localhost:8080 (ou WEB_PORT de infra/docker/.env).'
    }
    if ($Action -eq 'down') { Write-Host 'Containers removidos. Banco local preservado.' }
    exit 0
} catch {
    [Console]::Error.WriteLine($_.Exception.Message)
    exit 1
}
