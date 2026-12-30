---
title: Dawn
sidebar_label: dawn
description: Where Img2Num sets the Dawn commit that its native builds use, what reads it, and how to move to another commit.
keywords: [Dawn, WebGPU, third_party, submodule, dawn.json, update Dawn, dev image, docker-build]
---

[Dawn](https://github.com/google/dawn) is the WebGPU implementation behind the native builds of Img2Num: the C++ library, the C bindings and the Python package.
It is compiled from the sources in `third_party/dawn`.

The web build does not use it.
It gets WebGPU from Emscripten's `emdawnwebgpu` port, so nothing on this page changes the web build.

## Where the commit is set

Img2Num uses one Dawn commit, and it is set in two places that have to agree:

| Place                               | What it is                                                                           |
| :---------------------------------- | :----------------------------------------------------------------------------------- |
| `dawn_sha` in `.versions/dawn.json` | The pin. The other keys in that file are the options that Dawn itself is built with. |
| `third_party/dawn`                  | The git submodule with Dawn's sources, checked out at the pinned commit.             |

No other file names the commit. These read the two places:

| What reads them             | What it does with them                                                                                                                                                                                                                 |
| :-------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/build_dawn.py`     | Builds and installs Dawn for the dev image (`Dockerfile.dev`), and only when the sources are at the pinned commit. It records that commit next to the installed Dawn.                                                                  |
| `core/CMakeLists.txt`       | Uses an installed Dawn only when its record matches the pin, and stops otherwise. Where none is installed, as in the release builds, it builds Dawn from `third_party/dawn`, after checking that the checkout is at the pinned commit. |
| The `package_contents` test | Compares the Dawn commit that an installed package names with the pin.                                                                                                                                                                 |

What these checks say when the dev image and a checkout disagree is listed on the testing page, under [Which Dawn is used](/docs/contributing/testing/#which-dawn-is-used).

## Updating Dawn

In short: move the two places in one commit, get a dev image built for the pull request, and run CI again (it is expected to fail before the new Docker dev image is built because Dawn is baked into it).

:::note[Workflow Runs]

Where this section mentions workflow runs, external contributors are not expected to run them as GitHub blocks that from happening for security reasons. A maintainer will run the workflows.

If they are unsure about the failing CI jobs, point them here so they can understand exactly why it needs a re-run and a new image.

:::

### 1. Move the pin and the submodule

Choose the commit and take its full 40-character hash.
Dawn's repository on GitHub has one branch, `main`, and tags commits as `v<date>.<time>` ([CalVer](https://calver.org/)):

```bash title="The five newest Dawn tags and their commits"
git ls-remote --tags https://github.com/google/dawn.git | tail -n 5
```

Then, from the root of the repository:

```bash title="Move both places to the new commit"
NEW="<full commit hash>"
git -C third_party/dawn fetch --depth 1 origin "$NEW"
git -C third_party/dawn checkout "$NEW"
sed -i "s/\"dawn_sha\": \"[0-9a-f]*\"/\"dawn_sha\": \"$NEW\"/" .versions/dawn.json
git add third_party/dawn .versions/dawn.json
```

The `sed` line needs GNU sed. Changing `dawn_sha` in an editor does the same.

Commit the two together.
When only one of them has moved, every build of Dawn from `third_party/dawn` stops and names both commits.

### 2. Get a dev image built for the pull request

The dev image has Dawn prebuilt, and at this point it is still the old one.
So the first CI run of the pull request stops while configuring, with a message that starts with "The prebuilt Dawn in". That is the check doing its work, and not a fault in the pull request.

A maintainer comments `/docker-build <sha>` on the pull request, where `<sha>` is the commit the pull request is at.
`Docker CI` then publishes `ghcr.io/ryan-millard/img2num-dev:pr-<number>`. This takes a while, because it compiles Dawn.
Its status comment links to the commit and run; failed or refused builds include a diagnostic. Wait for a successful build of the current PR head before using the tag.

CI picks its image in its first job, `Set Docker image`. So once the image is published, run all jobs again, and not only the failed ones.

To work on the pull request locally, use the same image:

```bash title="Open a shell in the image of pull request 123"
./img2num sh --ghcr-img pr-123
```

:::tip[Correct Command to Open the Container]

`.github/workflows/docker-ci.yml` will comment the correct command to use (e.g., [PR #871's comment](https://github.com/Ryan-Millard/Img2Num/pull/871#issuecomment-8040027873)) to
open the newly-built container, so use that instead.

:::

The page on the [`img2num` script](/docs/contributing/img2num-docker-script/) describes that flag.

### 3. Fix what the new Dawn changes

`just cmake test` in that image shows what no longer builds or passes. Two things follow Dawn:

- **Its API.** When WebGPU types or calls have changed, the C++ in `core/` has to follow.
- **Its third-party code.** The `package_contents` test looks for licence notices at paths inside Dawn, which are listed in `cmake/PackageContentsCheck.cmake`. When Dawn moves one of them, the test fails and the list needs the new path.

### 4. After the merge

A push to `dev` or `main` makes `Docker CI` build that branch's image again (`:dev` or `:main`), now with the new Dawn.
If that build fails or needs to be refreshed, an authorized maintainer can run `gh workflow run docker-ci.yml --ref dev` (or `--ref main`) from the upstream repository, optionally adding `-f no_cache=true` to rebuild without reading the cache. There is no need to push an empty commit.
The CI and release runs that the same push starts still get the old image, and stop the way the pull request did at first. Run all their jobs again when `Docker CI` has finished.

Every other checkout needs the new commit as well, and the current image:

```bash title="Move third_party/dawn to the pinned commit"
git submodule update --init --depth 1 third_party/dawn
```

## When the new Dawn reaches users

The release builds of the C++, C and Python packages compile Dawn from `third_party/dawn`, so the first release of each after the update contains the new Dawn.

The update does not start a release by itself: `.versions/` and `third_party/` are outside the package paths in `release-please-config.json`.
