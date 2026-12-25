---
id: img2num-docker-script
title: Img2Num Docker Script
sidebar_label: Docker Script
sidebar_position: 3
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

The `img2num` script is the recommended way to interact with the Docker development
environment. It automatically manages the development container for you.

:::tip[Automatic image selection]

You normally **don't need to specify a Docker image**.

The script automatically:

1. Reuses the last image you used.
2. Falls back to the default development image if none has been selected.

The image selection flags below are only useful if you want to override this behaviour
(see [Selecting a Docker image](#selecting-a-docker-image)).

:::

## Common commands

### Open a shell

<Tabs
defaultValue="bash"
values={[
  { label: "Linux / macOS", value: "bash" },
  { label: "Windows CMD", value: "cmd" },
  { label: "PowerShell", value: "powershell" },
]}>

<TabItem value="bash">

```bash title="Paste this in your terminal"
./img2num sh
```

</TabItem>

<TabItem value="cmd">

```batch title="Paste this in your terminal"
.\img2num.bat sh
```

</TabItem>

<TabItem value="powershell">

```powershell title="Paste this in your terminal"
.\img2num.ps1 sh
```

</TabItem>

</Tabs>

Starts (if necessary) and opens an interactive Bash shell inside the Docker development container.

### Run a command

<Tabs
defaultValue="bash"
values={[
  { label: "Linux / macOS", value: "bash" },
  { label: "Windows CMD", value: "cmd" },
  { label: "PowerShell", value: "powershell" },
]}>

<TabItem value="bash">

```bash title="Paste this in your terminal"
./img2num run <command>
```

</TabItem>

<TabItem value="cmd">

```batch title="Paste this in your terminal"
.\img2num.bat run <command>
```

</TabItem>

<TabItem value="powershell">

```powershell title="Paste this in your terminal"
.\img2num.ps1 run <command>
```

</TabItem>

</Tabs>

Runs a one-off command inside the Docker development container.

Example:

```bash
./img2num run just docs build
```

> `run` and `exec` are interchangeable.

### Stop the container

<Tabs
defaultValue="bash"
values={[
  { label: "Linux / macOS", value: "bash" },
  { label: "Windows CMD", value: "cmd" },
  { label: "PowerShell", value: "powershell" },
]}>

<TabItem value="bash">

```bash
./img2num stop
```

</TabItem>

<TabItem value="cmd">

```batch
.\img2num.bat stop
```

</TabItem>

<TabItem value="powershell">

```powershell
.\img2num.ps1 stop
```

</TabItem>

</Tabs>

Stops the running development container while preserving its data.

## Selecting a Docker image

Most users can ignore this section.

If you need to use a different development image, you can override the automatically
selected image for a single command.

### `--img`

Use a specific Docker image.

```bash
./img2num sh --img ghcr.io/ryan-millard/img2num-dev:latest
```

### `--dh-img`

Shorthand for Docker Hub images.

```bash
./img2num sh --dh-img dev
```

Equivalent to:

```bash
./img2num sh --img ryanmillard/img2num-dev:dev
```

### `--ghcr-img`

Shorthand for GitHub Container Registry images.

```bash
./img2num sh --ghcr-img latest
```

Equivalent to:

```bash
./img2num sh --img ghcr.io/ryan-millard/img2num-dev:latest
```

## Using an NVIDIA GPU

This section matters for work on the WebGPU code paths of the
native builds. You can ignore this section if you don't plan to work on those parts of the project.

By default the
[`Dockerfile.dev`](https://github.com/Ryan-Millard/Img2Num/blob/main/Dockerfile.dev)
container has no GPU, so native builds run their WebGPU code on a software
renderer (`llvmpipe`). The `--gpu` flag gives the container access to your
NVIDIA GPU instead. Browser and WASM builds are unaffected because they always use
your browser's GPU via interfaces that are already accessible.

### Requirements

- An NVIDIA GPU with up-to-date drivers.
- **Linux:** the [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html).
- **Windows:** Docker Desktop with the WSL 2 backend, or Docker Engine inside a WSL 2 distribution with the
  NVIDIA Container Toolkit installed.

### Turn it on

<Tabs
defaultValue="bash"
values={[
  { label: "Linux / WSL 2", value: "bash" },
  { label: "Windows CMD", value: "cmd" },
  { label: "PowerShell", value: "powershell" },
]}>

<TabItem value="bash">

```bash title="Paste this in your terminal"
./img2num sh --gpu
```

</TabItem>

<TabItem value="cmd">

```bat title="Paste this in your terminal"
.\img2num.bat sh --gpu
```

</TabItem>

<TabItem value="powershell">

```powershell title="Paste this in your terminal"
.\img2num.ps1 sh --gpu
```

</TabItem>

</Tabs>

`--gpu` is the only flag you need. It gives the container access to the GPU and switches to the GPU image
(`img2num-dev:gpu`) by itself. The first run builds that image from `Dockerfile-gpu.dev`, which takes a few
minutes.

The setting is remembered: later commands keep using the GPU until you turn it off again with `--no-gpu`.

```bash
./img2num sh --no-gpu
```

### Check that it works

:::warning[`nvidia-smi` is not enough]

`nvidia-smi` working inside the container only shows that the GPU is visible. It does **not** show that
WebGPU is using it: Img2Num silently falls back to the software renderer when Vulkan cannot reach the GPU.

:::

Inside the container, ask Vulkan which devices it can see:

```bash title="Run inside the Docker container"
vulkaninfo --summary
```

| `deviceName` in the output                  | Meaning                                         |
| ------------------------------------------- | ----------------------------------------------- |
| `NVIDIA GeForce ...`                        | Working (Linux).                                |
| `Microsoft Direct3D12 (NVIDIA GeForce ...)` | Working (Windows / WSL 2).                      |
| Only `llvmpipe (LLVM ...)`                  | Not working: only the software renderer exists. |

Then confirm that Img2Num itself picked the GPU. Build with logging enabled and run an example app:

```bash title="Run inside the Docker container"
just cmake build Release INFO
just console-cpp path/to/image.jpg
```

The log contains an `Adapter:` line that names the device and driver in use, for example
`Adapter: Microsoft Direct3D12 (NVIDIA GeForce RTX ...) | Dozen: Mesa ...` under WSL 2. If it names `llvmpipe`
and is followed by a warning that the adapter "is a software rasterizer", the GPU is not being used.

### Keeping the GPU image up to date

The local GPU image is only built when it is missing, so it does **not** pick up later changes to
`Dockerfile-gpu.dev` by itself. The script warns you when the image was built from a different version of
that file. Rebuild it with:

```bash
./img2num build --gpu
```

### How it works

- `--gpu` layers `docker-compose.gpu.yml` on top of `docker-compose.yml`, which asks Docker for the NVIDIA
  GPU and switches to the image built from `Dockerfile-gpu.dev`.
- Under WSL 2 the script also adds `docker-compose.wsl.yml`. NVIDIA ships no Vulkan driver for WSL 2, so the
  GPU is reached through Mesa's `dzn` driver (Vulkan on Direct3D 12) instead. That driver is not a
  conformant Vulkan implementation: it is fine for development, but confirm GPU-specific results on native
  Linux before relying on them.
- GPU and non-GPU modes remember their images separately, so switching with `--gpu` / `--no-gpu` also
  switches images.

### Troubleshooting

- **`could not select device driver "nvidia"`**: Docker cannot find the NVIDIA runtime. Install the NVIDIA
  Container Toolkit (Linux), or enable the WSL 2 backend in Docker Desktop (Windows).
- **`vulkaninfo` only lists `llvmpipe`**: rebuild the GPU image with `./img2num build --gpu`. An image built
  before the last change to `Dockerfile-gpu.dev` can lack the driver setup your platform needs.

## More commands

The script also supports commands such as:

- `restart`
- `down`
- `purge`
- `destroy`
- `logs`
- `last-image`

For the complete command reference, run:

<Tabs
defaultValue="bash"
values={[
  { label: "Linux / macOS", value: "bash" },
  { label: "Windows CMD", value: "cmd" },
  { label: "PowerShell", value: "powershell" },
]}>

<TabItem value="bash">

```bash
./img2num help
```

</TabItem>

<TabItem value="cmd">

```batch
.\img2num.bat help
```

</TabItem>

<TabItem value="powershell">

```powershell
.\img2num.ps1 help
```

</TabItem>

</Tabs>
