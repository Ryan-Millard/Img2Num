#!/usr/bin/env pwsh
# ======================================================================
# ⚠️ Recommended: use Bash / WSL2 for full compatibility
#
#   You may need to run: powershell -ExecutionPolicy Bypass -File .\img2num.ps1 ...
# ======================================================================

# ---------------------------------------------------------------------------
# Argument parsing — strip --img <value> and --gpu/--no-gpu from args before mode dispatch
# ---------------------------------------------------------------------------
param(
    [Parameter(ValueFromRemainingArguments=$true)]
    [string[]]$AllArgs
)

$IMG2NUM_IMAGE_FLAG = ""
$IMG2NUM_IMAGE_SOURCE_SET = $false
$IMG2NUM_GPU_FLAG = ""
$FilteredArgs = [System.Collections.Generic.List[string]]::new()

if ($null -eq $AllArgs) { $AllArgs = @() }

for ($i = 0; $i -lt $AllArgs.Count; $i++) {
    $arg = $AllArgs[$i]
    # Everything after `--` is passed through untouched (e.g. `build -- --progress=plain`)
    if ($arg -eq "--") {
        $FilteredArgs.AddRange([string[]]$AllArgs[$i..($AllArgs.Count - 1)])
        break
    }
    if ($arg -eq "--gpu") {
        $IMG2NUM_GPU_FLAG = "1"
    } elseif ($arg -eq "--no-gpu") {
        $IMG2NUM_GPU_FLAG = "0"
    } elseif ($arg -in @("--img", "--dh-img", "--ghcr-img")) {
        if ($IMG2NUM_IMAGE_SOURCE_SET) {
            Write-Error "Error: Only one of --img, --dh-img, or --ghcr-img may be used."
            exit 1
        }
        $IMG2NUM_IMAGE_SOURCE_SET = $true
        $flag = $arg
        $i++
        if ($i -ge $AllArgs.Count -or $AllArgs[$i] -eq "") {
            Write-Error "Error: $flag requires a tag argument."
            exit 1
        }
        $val = $AllArgs[$i]
        if ($flag -in @("--dh-img", "--ghcr-img") -and $val -match ":") {
            Write-Error "Error: $flag expects a tag, not a full image (no ':'). Use --img instead."
            exit 1
        }
        switch ($flag) {
            "--img"      { $IMG2NUM_IMAGE_FLAG = $val }
            "--dh-img"   { $IMG2NUM_IMAGE_FLAG = "ryanmillard/img2num-dev:$val" }
            "--ghcr-img" { $IMG2NUM_IMAGE_FLAG = "ghcr.io/ryan-millard/img2num-dev:$val" }
        }
    } else {
        $FilteredArgs.Add($arg)
    }
}

$Mode = if ($FilteredArgs.Count -gt 0) { $val = $FilteredArgs[0]; $FilteredArgs.RemoveAt(0); $val } else { "" }
$RemainingArgs = $FilteredArgs.ToArray()

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------
$IMG2NUM_DEFAULT_IMAGE = "ryanmillard/img2num-dev:dev"
# --gpu switches to this image by itself. CI publishes it from `dev`, layered on the image above, and it is pulled
# the same way; when it can't be pulled it is built locally from Dockerfile-gpu.dev instead (see Run-InContainer).
$IMG2NUM_DEFAULT_GPU_IMAGE = "ryanmillard/img2num-dev:gpu-dev"
$IMG2NUM_STATE_FILE = Join-Path $PSScriptRoot ".img2num-state"

# ---------------------------------------------------------------------------
# State helpers
# ---------------------------------------------------------------------------

# Sets KEY=value in the state file, replacing an existing KEY= line or appending one.
function Set-StateValue {
    [CmdletBinding(SupportsShouldProcess = $true)]
    param(
        [string]$Key,
        [string]$Value
    )

    $lines = @()
    if (Test-Path $IMG2NUM_STATE_FILE) {
        $lines = @(Get-Content -Path $IMG2NUM_STATE_FILE)
    } else {
        $lines = @(
            "# This file is managed by the img2num scripts."
            "# Do not edit manually."
        )
    }

    $done = $false
    $newContent = @(
        foreach ($line in $lines) {
            if (-not $done -and $line.StartsWith("$Key=")) {
                $done = $true
                "$Key=$Value"
            } else {
                $line
            }
        }
    )
    if (-not $done) {
        $newContent += "$Key=$Value"
    }

    if ($PSCmdlet.ShouldProcess($IMG2NUM_STATE_FILE, "Set $Key=$Value")) {
        Set-Content -Path $IMG2NUM_STATE_FILE -Value $newContent -Encoding UTF8
    }
}

# Returns the value of KEY= from the state file, or "" if it is missing.
function Get-StateValue {
    param([string]$Key)

    if (Test-Path $IMG2NUM_STATE_FILE) {
        foreach ($line in Get-Content -Path $IMG2NUM_STATE_FILE) {
            if ($line.StartsWith("$Key=")) {
                return $line.Substring($Key.Length + 1).Trim()
            }
        }
    }
    return ""
}

# Returns "1" if GPU access is enabled, else "0", in priority order:
#   1. --gpu / --no-gpu flag
#   2. State file  (persisted from last build/run/exec/sh that used a GPU flag)
#   3. Default: "0"
function Get-GpuMode {
    if ($IMG2NUM_GPU_FLAG) {
        return $IMG2NUM_GPU_FLAG
    }
    if ((Get-StateValue -Key "GPU") -eq "1") {
        return "1"
    }
    return "0"
}

$IMG2NUM_GPU = (Get-GpuMode) -eq "1"

if ($IMG2NUM_GPU) {
    $IMG2NUM_STATE_PREFIX = "GPU_"
    $IMG2NUM_DEFAULT_IMAGE = $IMG2NUM_DEFAULT_GPU_IMAGE
} else {
    $IMG2NUM_STATE_PREFIX = ""
}

# Returns $true when Docker runs inside WSL2 (Docker Desktop's WSL2 backend, or Docker in a WSL2 distro). That is
# the only place docker-compose.wsl.yml applies: native Linux and Hyper-V engines have no /dev/dxg to pass through.
function Test-Wsl2DockerHost {
    # Ask the engine itself: its kernel is "...-microsoft-standard-WSL2" when it runs inside WSL2.
    if (Get-Command docker -ErrorAction SilentlyContinue) {
        $kernel = docker info --format '{{.KernelVersion}}' 2>$null
        if ($LASTEXITCODE -eq 0 -and "$kernel".Trim()) {
            return ("$kernel" -match "microsoft")
        }
    }
    # Docker didn't answer (not running yet?), so go by where this script runs, like the Bash script does.
    if ($env:OS -eq "Windows_NT" -or $env:WSL_DISTRO_NAME) {
        return $true
    }
    if (Test-Path -LiteralPath "/proc/version") {
        $procVersion = Get-Content -LiteralPath "/proc/version" -Raw -ErrorAction SilentlyContinue
        return ("$procVersion" -match "microsoft")
    }
    return $false
}

# Commands that go through Docker Compose (the others never need to ask Docker which host it runs on).
$ComposeModes = @("run", "exec", "sh", "shell", "bash", "term", "terminal", "stop", "restart", "down", "purge",
    "destroy", "logs")

# GPU access layers docker-compose.gpu.yml on top of docker-compose.yml to expose NVIDIA GPUs to the container.
$ComposeArgs = @("-f", (Join-Path $PSScriptRoot "docker-compose.yml"))
if ($IMG2NUM_GPU) {
    $ComposeArgs += @("-f", (Join-Path $PSScriptRoot "docker-compose.gpu.yml"))
    # WSL2 passthrough: --device=/dev/dxg -v /usr/lib/wsl:/usr/lib/wsl -e LD_LIBRARY_PATH=/usr/lib/wsl/lib
    if ($Mode -in $ComposeModes -and (Test-Wsl2DockerHost)) {
        $ComposeArgs += @("-f", (Join-Path $PSScriptRoot "docker-compose.wsl.yml"))
    }
}

function Invoke-Compose {
    docker compose @ComposeArgs @args
}

# Persists the image (and optionally its pull policy). GPU and non-GPU modes use separate keys
# (GPU_IMAGE/GPU_PULL_POLICY vs IMAGE/PULL_POLICY) so toggling --gpu switches images too.
function Save-State {
    param(
        [string]$Image,
        [string]$PullPolicy = ""
    )

    Set-StateValue -Key "${IMG2NUM_STATE_PREFIX}IMAGE" -Value $Image
    if ($PullPolicy) {
        Set-StateValue -Key "${IMG2NUM_STATE_PREFIX}PULL_POLICY" -Value $PullPolicy
    }
}

# Returns the image to use, in priority order:
#   1. --img, --ghcr-img, --dh-img flag
#   2. IMG2NUM_IMAGE env var (caller-supplied override)
#   3. State file  (persisted from last `up`; GPU_IMAGE in GPU mode)
#   4. Hardcoded default ($IMG2NUM_DEFAULT_GPU_IMAGE in GPU mode)
function Load-Image {
    if ($IMG2NUM_IMAGE_FLAG) {
        return $IMG2NUM_IMAGE_FLAG
    }
    if ($env:IMG2NUM_IMAGE) {
        return $env:IMG2NUM_IMAGE
    }
    $val = Get-StateValue -Key "${IMG2NUM_STATE_PREFIX}IMAGE"
    if ($val) {
        return $val
    }
    return $IMG2NUM_DEFAULT_IMAGE
}

# Returns the Docker Compose pull policy from the state file.
# Falls back to "always" when no policy has been saved.
function Get-PullPolicy {
    param(
        [string]$Image
    )

    $savedImage = Get-StateValue -Key "${IMG2NUM_STATE_PREFIX}IMAGE"
    if ($savedImage -eq $Image) {
        $val = Get-StateValue -Key "${IMG2NUM_STATE_PREFIX}PULL_POLICY"
        if ($val) {
            return $val
        }
    }

    return "always"
}

# Refreshes the Dockerfile-gpu.dev base image. `docker build` and compose builds otherwise reuse a stale local copy
# (e.g. an old bullseye-based image whose apt mirrors are gone). Locally built bases can't be pulled, so they're skipped.
function Update-GpuBaseImage {
    [CmdletBinding(SupportsShouldProcess = $true)]
    param([string]$BaseImage)

    if (-not $BaseImage) {
        $BaseImage = if ($env:IMG2NUM_BASE_IMAGE) { $env:IMG2NUM_BASE_IMAGE } else { "ryanmillard/img2num-dev:latest" }
    }
    if ($BaseImage -like "img2num-dev:*") {
        return
    }
    if ($PSCmdlet.ShouldProcess($BaseImage, "Pull GPU base image")) {
        Write-Host "Pulling GPU base image $BaseImage..."
        docker pull $BaseImage
        if ($LASTEXITCODE -ne 0) {
            Write-Warning "Could not pull $BaseImage; using the local copy if there is one."
        }
    }
}

# docker-compose.gpu.yml has a build section, so `compose up` builds the GPU image from Dockerfile-gpu.dev when it
# is neither available locally nor pullable. This stamps that build and refreshes its base image first.
function Initialize-GpuImageBuild {
    $env:BUILD_DATE = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
    $gitSha = git rev-parse HEAD 2>$null
    $env:GIT_SHA = if ($LASTEXITCODE -eq 0) { "$gitSha" } else { "" }
    Update-GpuBaseImage
}

function Test-DockerImage {
    param([string]$Image)

    docker image inspect $Image *> $null
    return ($LASTEXITCODE -eq 0)
}

# Warns when the GPU image in use was built from a different version of Dockerfile-gpu.dev than this checkout's.
# Local GPU images are only built when missing, so an old one keeps being reused after the Dockerfile changes and
# silently lacks the newer GPU setup (e.g. the Mesa dzn driver that WSL2 needs); Dawn then falls back to a software
# rasterizer. Compares Dockerfile-gpu.dev at the commit the image was built from (its
# org.opencontainers.image.revision label, stamped from GIT_SHA) with the one at HEAD.
# A published image built from a commit ahead of this checkout is newer, not outdated, so that case stays quiet.
function Write-GpuImageOutdatedWarning {
    param([string]$Image)

    # Read labels as JSON: nested double quotes in a Go template are mangled by Windows PowerShell.
    $labelsJson = docker image inspect --format '{{json .Config.Labels}}' $Image 2>$null
    if ($LASTEXITCODE -ne 0 -or -not $labelsJson) {
        return
    }
    $labels = ($labelsJson | Out-String) | ConvertFrom-Json
    if (-not $labels -or $labels.'org.img2num.gpu' -ne "true") {
        return
    }

    # Built without GIT_SHA (or with something that isn't a commit hash): nothing to compare against.
    $imageRev = "$($labels.'org.opencontainers.image.revision')"
    if ($imageRev -notmatch '^[0-9a-fA-F]{7,64}$') {
        return
    }

    # Outside a git checkout (e.g. a source archive) there is no history to compare with.
    if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
        return
    }
    git -C $PSScriptRoot rev-parse --is-inside-work-tree *> $null
    if ($LASTEXITCODE -ne 0) {
        return
    }

    # The image comes from this checkout's commit or from a later one (e.g. :gpu-dev while this branch is behind dev).
    git -C $PSScriptRoot merge-base --is-ancestor HEAD $imageRev 2>$null
    if ($LASTEXITCODE -eq 0) {
        return
    }

    # `git diff --quiet` exits 1 when the file differs between the two commits. Any other failure means the
    # comparison isn't possible (e.g. the image's commit isn't in this clone), so stay quiet.
    $diffArgs = @("-C", $PSScriptRoot, "diff", "--quiet", $imageRev, "HEAD", "--", "Dockerfile-gpu.dev")
    git @diffArgs 2>$null
    if ($LASTEXITCODE -eq 1) {
        $shortRev = $imageRev.Substring(0, 7)
        Write-Warning "$Image was built from a different version of Dockerfile-gpu.dev (commit $shortRev)"
        Write-Warning "than this checkout's, so its GPU setup may be incomplete."
        Write-Warning "Build this checkout's version with: ./img2num.ps1 build --gpu"
    }
}

# ---------------------------------------------------------------------------
# Container helpers
# ---------------------------------------------------------------------------

# Run a command inside the dev container, using the resolved image.
# The image is exported so docker-compose.yml can reference ${IMG2NUM_IMAGE}.
function Run-InContainer {
    param([string[]]$CmdArgs)

    $image = Load-Image

    # Compose reads the variables set below from the environment. Unlike the Bash script's exports, `$env:`
    # changes outlive this script when it is run directly in a PowerShell session, and the next run would then
    # treat IMG2NUM_IMAGE as a caller-supplied override. So the caller's values are put back afterwards.
    $envNames = @("IMG2NUM_IMAGE", "IMG2NUM_PULL_POLICY", "BUILD_DATE", "GIT_SHA")
    $savedEnv = @{}
    foreach ($name in $envNames) {
        # $null when the variable isn't set
        $savedEnv[$name] = [Environment]::GetEnvironmentVariable($name)
    }

    try {
        # Locally built images don't exist on any registry, so never try to pull them.
        if ($image -like "img2num-dev:*") {
            $pullPolicy = "missing"
            if (-not (Test-DockerImage -Image $image)) {
                if ($IMG2NUM_GPU) {
                    Write-Host "Local image $image not found; building it from Dockerfile-gpu.dev..."
                    Initialize-GpuImageBuild
                } else {
                    Write-Error "Error: local image $image not found."
                    Write-Host "Run: ./img2num.ps1 build"
                    exit 1
                }
            }
        } elseif ($IMG2NUM_IMAGE_SOURCE_SET) {
            $pullPolicy = "always"
        } else {
            $pullPolicy = Get-PullPolicy -Image $image
        }

        # A registry GPU image that isn't here yet is pulled by `compose up`. When it can't be pulled (e.g. :gpu-dev
        # before CI has published it, or no network), Compose builds it from Dockerfile-gpu.dev under the same name.
        if ($IMG2NUM_GPU -and $image -notlike "img2num-dev:*" -and -not (Test-DockerImage -Image $image)) {
            docker manifest inspect $image *> $null
            if ($LASTEXITCODE -ne 0) {
                Write-Host "$image can't be pulled (not published yet, or the registry is unreachable)."
                Write-Host "Building it locally from Dockerfile-gpu.dev instead..."
                Initialize-GpuImageBuild
            }
        }

        if ($IMG2NUM_GPU -and (Test-DockerImage -Image $image)) {
            # Read labels as JSON: nested double quotes in a Go template are mangled by Windows PowerShell.
            $labelsJson = docker image inspect --format '{{json .Config.Labels}}' $image 2>$null
            $isGpuImage = $false
            if ($LASTEXITCODE -eq 0 -and $labelsJson) {
                $labels = ($labelsJson | Out-String) | ConvertFrom-Json
                if ($labels -and $labels.'org.img2num.gpu' -eq "true") {
                    $isGpuImage = $true
                }
            }
            if (-not $isGpuImage) {
                Write-Warning "$image was not built from Dockerfile-gpu.dev; Dawn may not see the NVIDIA GPU."
            }
        }

        Save-State -Image $image -PullPolicy $pullPolicy
        if ($IMG2NUM_GPU_FLAG) {
            Set-StateValue -Key "GPU" -Value $IMG2NUM_GPU_FLAG
        }
        $env:IMG2NUM_IMAGE = $image
        $env:IMG2NUM_PULL_POLICY = $pullPolicy

        Invoke-Compose up -d dev
        if ($LASTEXITCODE -ne 0) {
            # Don't fall through to `exec`: an older container (e.g. the non-GPU one) may still be running.
            $upExitCode = $LASTEXITCODE
            Write-Error "Error: could not start container 'dev' (docker compose up exited with code $upExitCode)."
            exit $upExitCode
        }

        $ps = Invoke-Compose ps -q --status running dev 2>$null
        if ([string]::IsNullOrWhiteSpace("$ps")) {
            Write-Error "Error: container 'dev' is not running."
            exit 1
        }

        # Checked after `up`, so a freshly pulled or built image is the one inspected.
        if ($IMG2NUM_GPU) {
            Write-GpuImageOutdatedWarning -Image $image
        }

        # No TTY in GitHub Actions
        $tty = if ($env:CI) { @("-T") } else { @() }
        Invoke-Compose exec @tty dev @CmdArgs
    } finally {
        foreach ($name in $envNames) {
            if ($null -eq $savedEnv[$name]) {
                Remove-Item -Path "Env:\$name" -ErrorAction SilentlyContinue
            } else {
                Set-Item -Path "Env:\$name" -Value $savedEnv[$name]
            }
        }
    }
}

# ---------------------------------------------------------------------------
# Main command dispatch
# ---------------------------------------------------------------------------

# Ensure that Docker is available for the relevant commands.
if ($Mode -in @("build","stop","restart","down","purge","destroy","logs")) {
    if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
        Write-Error "Error: docker is unavailable (not installed, not running or not in PATH)."
        exit 1
    }
}

if ($IMG2NUM_GPU -and $Mode -in @("run","exec","sh","shell","bash","term","terminal")) {
    $runtimes = docker info --format '{{json .Runtimes}}' 2>$null
    if (-not ("$runtimes" -match "nvidia") -and
        -not (Get-Command nvidia-container-runtime-hook -ErrorAction SilentlyContinue)) {
        Write-Warning "NVIDIA Container Toolkit not detected; GPU access will likely fail."
        Write-Warning "See https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html"
    }
}

# BuildKit is required for Dockerfile.dev cache mounts.
if ($Mode -eq "build") {
    docker buildx version *> $null
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Error: Docker BuildKit is unavailable."
        Write-Error "Ensure Docker Buildx/BuildKit is installed and enabled."
        exit 1
    }
}

# Dockerfile-gpu.dev only layers on top of a prebuilt Dockerfile.dev image, so it needs neither.
if ($Mode -eq "build" -and -not $IMG2NUM_GPU) {
    $dawnCMake = Join-Path $PSScriptRoot "third_party\dawn\CMakeLists.txt"

    if (-not (Test-Path $dawnCMake)) {
        Write-Error "Error: third_party/dawn is not initialized."
        Write-Host "Run: git submodule update --init --recursive"
        exit 1
    }

    $emscriptenConfig = Join-Path $PSScriptRoot ".versions\.emscripten.json"

    if (-not (Test-Path $emscriptenConfig)) {
        Write-Error "Error: .versions/.emscripten.json is missing."
        exit 1
    }
}

switch ($Mode) {
    "build" {
        $buildImage = if ($IMG2NUM_IMAGE_FLAG) {
            $IMG2NUM_IMAGE_FLAG
        } elseif ($env:IMG2NUM_IMAGE) {
            $env:IMG2NUM_IMAGE
        } elseif ($IMG2NUM_GPU) {
            "img2num-dev:gpu"
        } else {
            "img2num-dev:local"
        }

        $dockerfile = if ($IMG2NUM_GPU) { "Dockerfile-gpu.dev" } else { "Dockerfile.dev" }

        $buildDate = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")

        $gitSha = git rev-parse HEAD

        $dockerBuildArgs = @(
            "-f", (Join-Path $PSScriptRoot $dockerfile),
            "--build-arg", "BUILD_DATE=$buildDate",
            "--build-arg", "GIT_SHA=$gitSha",
            "-t", $buildImage
        )

        $separatorIndex = [Array]::IndexOf($RemainingArgs, "--")
        $ownArgs = if ($separatorIndex -ge 0) {
            if ($separatorIndex -gt 0) { $RemainingArgs[0..($separatorIndex - 1)] } else { @() }
        } else {
            $RemainingArgs
        }

        if ($ownArgs -contains "--no-cache") {
            $dockerBuildArgs += "--no-cache"
        }

        $passThroughArgs = @()
        if ($separatorIndex -ge 0 -and $separatorIndex -lt ($RemainingArgs.Count - 1)) {
            $passThroughArgs = @($RemainingArgs[($separatorIndex + 1)..($RemainingArgs.Count - 1)])
        }

        if ($IMG2NUM_GPU) {
            # The base can come from `-- --build-arg IMG2NUM_BASE_IMAGE=...` or the IMG2NUM_BASE_IMAGE env var
            # (handy on Windows, where PowerShell may swallow `--`).
            # Only --build-arg values count: `--label IMG2NUM_BASE_IMAGE=...` and the like don't set the base image.
            $baseImage = ""
            $prevArg = ""
            foreach ($a in $passThroughArgs) {
                if ($prevArg -ceq "--build-arg" -and $a -clike "IMG2NUM_BASE_IMAGE=*") {
                    $baseImage = $a.Substring("IMG2NUM_BASE_IMAGE=".Length)
                } elseif ($a -clike "--build-arg=IMG2NUM_BASE_IMAGE=*") {
                    $baseImage = $a.Substring("--build-arg=IMG2NUM_BASE_IMAGE=".Length)
                }
                $prevArg = $a
            }
            if (-not $baseImage -and $env:IMG2NUM_BASE_IMAGE) {
                $baseImage = $env:IMG2NUM_BASE_IMAGE
                $dockerBuildArgs += @("--build-arg", "IMG2NUM_BASE_IMAGE=$baseImage")
            }
            Update-GpuBaseImage -BaseImage $baseImage
        }

        $dockerBuildArgs += $passThroughArgs

        $dockerBuildArgs += $PSScriptRoot

        docker build @dockerBuildArgs

        if ($LASTEXITCODE -ne 0) {
            Write-Error "Error: Docker build failed."
            exit $LASTEXITCODE
        }

        Save-State -Image $buildImage -PullPolicy "missing"
        if ($IMG2NUM_GPU_FLAG) {
            Set-StateValue -Key "GPU" -Value $IMG2NUM_GPU_FLAG
        }

        Write-Host "Successfully built $buildImage"
        break
    }
    # Arbitrary one-off commands
    # Run command in shell, then leave
    { $_ -in @("run","exec") } {
        if ($RemainingArgs.Count -gt 0) {
            Run-InContainer -CmdArgs $RemainingArgs
        } else {
            Write-Error "Error: run/exec requires a command."
            exit 1
        }
    }

    # Open a shell in the container
    { $_ -in @("sh","shell","bash","term","terminal") } {
        Run-InContainer -CmdArgs @("bash")
    }

    # Docker management shortcuts
    "stop"    { Invoke-Compose stop }
    "restart" { Invoke-Compose restart }
    "down"    { Invoke-Compose down }

    { $_ -in @("purge","destroy") } {
        Invoke-Compose down --volumes --remove-orphans
        if ($Mode -eq "destroy") {
            $imageToRemove = Load-Image
            Write-Host "Removing $imageToRemove in 5s..."
            Start-Sleep -Seconds 5
            if (Test-DockerImage -Image $imageToRemove) {
                docker rmi $imageToRemove 2>&1 | Out-Null
            }
            # Clear the persisted image and GPU setting so the next `up` falls back to the defaults
            if (Test-Path $IMG2NUM_STATE_FILE) {
                $content = Get-Content -Path $IMG2NUM_STATE_FILE
                $newContent = $content `
                    -replace '^IMAGE=.*', 'IMAGE=' `
                    -replace '^PULL_POLICY=.*', 'PULL_POLICY=' `
                    -replace '^GPU_IMAGE=.*', 'GPU_IMAGE=' `
                    -replace '^GPU_PULL_POLICY=.*', 'GPU_PULL_POLICY=' `
                    -replace '^GPU=.*', 'GPU='
                Set-Content -Path $IMG2NUM_STATE_FILE -Value $newContent -Encoding UTF8
            } else {
                Set-Content `
                    -Path $IMG2NUM_STATE_FILE `
                    -Value @(
                        "# This file is managed by the img2num scripts."
                        "# Do not edit manually."
                        "IMAGE="
                        "PULL_POLICY="
                        "GPU_IMAGE="
                        "GPU_PULL_POLICY="
                        "GPU="
                    ) `
                    -Encoding UTF8
            }
        }
    }

    # Tail logs
    "logs" { Invoke-Compose logs -f }

    { $_ -in @("last-img","last-image") } {
        Load-Image
    }

    # Fallback usage
    default {
        $EXIT_CODE = 0
        if ($Mode -ne "" -and $Mode -notin @("-h","--help")) {
            $EXIT_CODE = 1
            Write-Host "Unknown command used."
            Write-Host ""
        }
        Write-Host @"
Usage:
  ./img2num.ps1 [--img <image:tag>] [--gpu|--no-gpu] <command>

Commands:
    build               Build the local development Docker image.               [--img, --gpu, --no-gpu]
    run|exec <args>     Run arbitrary one-off command inside the container.     [--img, --dh-img, --ghcr-img, --gpu, --no-gpu]
    sh|shell|bash       Opens bash terminal in Docker container.                [--img, --dh-img, --ghcr-img, --gpu, --no-gpu]

    stop                Stops running Docker container (keeps containers, volumes & networks).
    restart             Restarts running Docker container.
    down                Stops running Docker container (keeps volumes).
    purge               Stops running Docker container (removes everything, including orphans).
    destroy             Same as purge, but deletes Docker image.                [--img, --dh-img, --ghcr-img]
    logs                Displays any relevant Docker logs.

    last-img|last-image Displays the resolved Docker image (based on current config).
    -h|--help           Displays this message.

Flags:
  --img                 Use a specific Docker image.
                          For build, this sets the local image tag.
                          E.g.: ./img2num.ps1 build --img img2num-dev:emsdk-bump
  --dh-img              Docker Hub shorthand for --img. Prefixes value with ryanmillard/img2num-dev:
                          E.g.: ./img2num.ps1 sh --dh-img dev
                            Resolves Docker image to ryanmillard/img2num-dev:dev
  --ghcr-img            GitHub shorthand for --img. Prefixes value with ghcr.io/ryan-millard/img2num-dev:
                          E.g.: ./img2num.ps1 sh --ghcr-img dev
                           Resolves Docker image to ghcr.io/ryan-millard/img2num-dev:dev
  --gpu                 Enable NVIDIA GPU access (for Dawn/WebGPU via Vulkan).
                          For build, uses Dockerfile-gpu.dev and defaults the tag to img2num-dev:gpu.
                          The GPU image is layered on ryanmillard/img2num-dev:latest; to use a local base:
                            ./img2num.ps1 build --gpu -- --build-arg IMG2NUM_BASE_IMAGE=img2num-dev:local
                          or set the IMG2NUM_BASE_IMAGE env var. Registry base images are re-pulled on each GPU build.
                          For run/exec/sh, adds docker-compose.gpu.yml (needs the NVIDIA Container Toolkit).
                          When Docker runs in WSL2 (e.g. Docker Desktop), also adds docker-compose.wsl.yml
                          (/dev/dxg, /usr/lib/wsl, LD_LIBRARY_PATH).
                          It also switches to the GPU image by itself, so no image flag is needed: by default
                          $IMG2NUM_DEFAULT_GPU_IMAGE, pulled like the normal image and built locally from
                          Dockerfile-gpu.dev when it can't be pulled. After ./img2num.ps1 build --gpu the local
                          img2num-dev:gpu is used instead (rebuild it after Dockerfile-gpu.dev changes).
                          Go back to the published image with: ./img2num.ps1 sh --dh-img gpu-dev
                          Persisted (with build/run/exec/sh): later commands keep GPU access until --no-gpu.
                            E.g.: ./img2num.ps1 build --gpu; ./img2num.ps1 sh
  --no-gpu              Disable GPU access (and persist that).

GPU Resolution (highest priority first):
  Applies to: all commands that use Docker Compose
  1. --gpu / --no-gpu flags
  2. Last setting used with this script (GPU= in .img2num-state file)
  3. Default: disabled

Image Resolution (highest priority first):
  Applies to: build, run, exec, sh/shell/bash, destroy
  1. Image flags (--img, --dh-img, --ghcr-img)
  2. IMG2NUM_IMAGE env var
  3. Last image used with this script (in .img2num-state file, tracked separately for GPU mode)
  4. Default: ryanmillard/img2num-dev:dev ($IMG2NUM_DEFAULT_GPU_IMAGE in GPU mode)
"@
        exit $EXIT_CODE
    }
}