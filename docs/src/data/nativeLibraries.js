// Everything that differs between the C and C++ flavours of the native library.
//
// The shared partials in src/md/_partials take one of these objects as props:
//
//   import Installation from "@site/src/md/_partials/native-installation.md";
//   import { cpp } from "@site/src/data/nativeLibraries";
//
//   <Installation {...cpp} />
//
// Versions come from the release-please manifest, so tags and download links follow each release without edits here.
import manifest from "../../../.release-please-manifest.json";

const REPOSITORY = "https://github.com/Ryan-Millard/Img2Num";

// Tag names are defined by .github/workflows/release.yml, archive names by release-native-archives.yml next to it.
function describeRelease({ tagPrefix, archivePrefix, version }) {
  const tag = `${tagPrefix}-v${version}`;
  const archive = (platform, extension) => `${archivePrefix}-v${version}-${platform}.${extension}`;

  return {
    version,
    tag,
    notesUrl: `${REPOSITORY}/releases/tag/${tag}`,
    downloadUrl: `${REPOSITORY}/releases/download/${tag}`,
    linuxArchive: archive("linux-x64", "tar.gz"),
    macosArchive: archive("macos-arm64", "tar.gz"),
    windowsArchive: archive("windows-x64", "zip"),
  };
}

// The archives have Dawn inside them from the release after `lastReleaseWithoutDawn` on. Until that release is out,
// the version in the manifest is still this last one, and `releaseHasDawn` lets a page say so instead of promising
// what the archives it links to do not have. If another release is cut before the change that added Dawn is merged,
// raise the two versions passed to this function below.
function describeDawn(version, lastReleaseWithoutDawn) {
  return { lastReleaseWithoutDawn, releaseHasDawn: version !== lastReleaseWithoutDawn };
}

export const c = {
  name: "C",

  // Source code
  codeLanguage: "c",
  sourceFile: "main.c",
  header: "cimg2num.h",
  imageToSvg: "img2num_image_to_svg",

  // CMake
  target: "CImg2Num", // when Img2Num is built inside your project (add_subdirectory)
  packageName: "CImg2Num", // when Img2Num is an installed package (find_package)
  importedTarget: "CImg2Num::CImg2Num",
  cmakeProject: "# CXX is listed too because the C API is implemented in C++\nproject(my_app LANGUAGES C CXX)",
  cmakeStandard: "set(CMAKE_C_STANDARD 11)\nset(CMAKE_C_STANDARD_REQUIRED ON)",

  // Releases
  packageDir: "img2num-c",
  release: describeRelease({ tagPrefix: "bindings-c", archivePrefix: "img2num-c", version: manifest["bindings/c"] }),
  releasesUrl: `${REPOSITORY}/releases?q=bindings-c&expanded=true`,
  ...describeDawn(manifest["bindings/c"], "0.2.2"),

  // Links
  installationPath: "/docs/c/installation",
  apiReferencePath: "/docs/c/api-reference",
  changelogPath: "/changelog/c",
  exampleApp: "console-c",
  exampleAppUrl: `${REPOSITORY}/tree/main/example-apps/console-c`,
};

export const cpp = {
  name: "C++",

  // Source code
  codeLanguage: "cpp",
  sourceFile: "main.cpp",
  header: "img2num.h",
  imageToSvg: "img2num::image_to_svg",

  // CMake
  target: "Img2Num", // when Img2Num is built inside your project (add_subdirectory)
  packageName: "Img2Num", // when Img2Num is an installed package (find_package)
  importedTarget: "Img2Num::Img2Num",
  cmakeProject: "project(my_app LANGUAGES CXX)",
  cmakeStandard: "set(CMAKE_CXX_STANDARD 17)\nset(CMAKE_CXX_STANDARD_REQUIRED ON)",

  // Releases
  packageDir: "img2num-cpp",
  release: describeRelease({ tagPrefix: "cpp", archivePrefix: "img2num-cpp", version: manifest.core }),
  releasesUrl: `${REPOSITORY}/releases?q=cpp&expanded=true`,
  ...describeDawn(manifest.core, "0.5.0"),

  // Links
  installationPath: "/docs/cpp/installation",
  apiReferencePath: "/docs/cpp/api-reference",
  changelogPath: "/changelog/cpp",
  exampleApp: "console-cpp",
  exampleAppUrl: `${REPOSITORY}/tree/main/example-apps/console-cpp`,
};
