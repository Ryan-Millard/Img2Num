import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import Layout from "@theme/Layout";
import CodeBlock from "@theme/CodeBlock";
import { Code2, MoveRight } from "lucide-react";
import React from "react";
import Card from "../../components/Card";
import PageHeader from "../../components/PageHeader";
import Section from "../../components/Section";
import BackgroundBand from "../../components/BackgroundBand";
import SectionHeader from "../../components/SectionHeader";
import { showcaseProjects } from "../../data/showcase";
import styles from "../index.module.css";
import showcaseStyles from "./showcase.module.css";
import CardGrid from "../../components/CardGrid";
import changelogPackages from "@site/plugins/changelogPlugin/packages.config.js";

const repoDir = "https://github.com/Ryan-Millard/Img2Num/tree/main/example-apps";

// Logos are Devicon's, as on the rest of the site. The four bindings reuse the changelog's own
// icons; React, Node.js and TypeScript come from the same set.
const devicon = (name, alt) => ({ src: `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${name}/${name}-original.svg`, alt });
const logos = {
  ...Object.fromEntries(changelogPackages.map((pkg) => [pkg.slug, pkg.icon])), // c, cpp, js, py
  node: devicon("nodejs", "Node.js"),
  react: devicon("react", "React"),
  ts: devicon("typescript", "TypeScript"),
};

const apps = [
  {
    lang: "React",
    slug: "react",
    dir: "react-js",
    codeLang: "javascript",
    logo: logos.react,
    title: "React color-by-number demo",
    desc: "Full interactive demo, bundled with Vite - the setup most web apps use.",
    code: `import { imageToUint8ClampedArray, imageToSvg } from "img2num";

const { pixels, width, height } = await imageToUint8ClampedArray(file);
const { svg } = await imageToSvg({ pixels, width, height });`,
    demo: "/example-apps/react-js/",
    docs: "/docs/js",
  },
  {
    lang: "ESM",
    slug: "esm",
    dir: "html-js",
    codeLang: "html",
    logo: logos.js,
    title: "HTML + ES Modules",
    desc: "The browser ESM build loaded natively. No bundler, no build step.",
    code: `<script type="module">
  import { imageToUint8ClampedArray, imageToSvg }
    from "https://cdn.jsdelivr.net/npm/img2num/dist/browser/img2num.js";

  const { pixels, width, height } = await imageToUint8ClampedArray(file);
  const { svg } = await imageToSvg({ pixels, width, height });
</script>`,
    demo: "/example-apps/esm/",
    docs: "/docs/js",
  },
  {
    lang: "IIFE",
    slug: "iife",
    dir: "html-js",
    codeLang: "html",
    logo: logos.js,
    title: "HTML + IIFE",
    desc: "One plain script tag, one global object. The simplest integration.",
    code: `<script src="https://cdn.jsdelivr.net/npm/img2num/dist/standalone/img2num.iife.js"></script>
<script>
  const { imageToUint8ClampedArray, imageToSvg } = Img2Num;

  async function convert(file) {
    const { pixels, width, height } = await imageToUint8ClampedArray(file);
    const { svg } = await imageToSvg({ pixels, width, height });
    return svg;
  }
</script>`,
    demo: "/example-apps/iife/",
    docs: "/docs/js",
  },
  {
    lang: "UMD",
    slug: "umd",
    dir: "html-js",
    codeLang: "javascript",
    logo: logos.js,
    title: "HTML + UMD (RequireJS)",
    desc: "Loaded as an AMD module - nothing is added to the global scope.",
    code: `requirejs.config({ paths: { img2num: "https://cdn.jsdelivr.net/npm/img2num/dist/standalone/img2num.umd" } });
requirejs(["img2num"], async ({ imageToUint8ClampedArray, imageToSvg }) => {
  const { pixels, width, height } = await imageToUint8ClampedArray(file);
  const { svg } = await imageToSvg({ pixels, width, height });
});`,
    demo: "/example-apps/umd/",
    docs: "/docs/js",
  },
  {
    lang: "Node ESM",
    slug: "node-esm",
    dir: "console-js-esm",
    codeLang: "javascript",
    logo: logos.node,
    title: "console-js-esm",
    desc: "The same WASM build in Node.js: decode with sharp, convert with imageToSvg.",
    code: `import { imageToSvg } from "img2num";
import sharp from "sharp";

const { data, info } = await sharp(imagePath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const pixels = new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength);
const { svg } = await imageToSvg({ pixels, width: info.width, height: info.height });`,
    docs: "/docs/js",
  },
  {
    lang: "Node CJS",
    slug: "node-cjs",
    dir: "console-js-cjs",
    codeLang: "javascript",
    logo: logos.node,
    title: "console-js-cjs",
    desc: "Identical to the ESM app, consumed with require() from CommonJS.",
    code: `const { imageToSvg } = require("img2num");
const sharp = require("sharp");

async function convert(imagePath) {
  const { data, info } = await sharp(imagePath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const pixels = new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength);
  const { svg } = await imageToSvg({ pixels, width: info.width, height: info.height });
  return svg;
}`,
    docs: "/docs/js",
  },
  {
    lang: "Node TS",
    slug: "node-ts",
    dir: "console-ts-esm",
    codeLang: "typescript",
    logo: logos.ts,
    title: "console-ts-esm",
    desc: "The Node ESM app in strict TypeScript, typed with the declarations img2num ships. Runs in Node.js with no build step.",
    code: `import { imageToSvg } from "img2num";
import type { ImageToSvgOptions, SvgResult } from "img2num";
import sharp from "sharp";

const { data, info } = await sharp(imagePath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const pixels: Uint8ClampedArray = new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength);
const options: ImageToSvgOptions = { pixels, width: info.width, height: info.height };
const { svg }: SvgResult = await imageToSvg(options);`,
    docs: "/docs/js",
  },
  {
    lang: "Python",
    slug: "python",
    dir: "console-py",
    codeLang: "python",
    logo: logos.py,
    title: "console-py",
    desc: "Pillow image in, SVG out with numpy zero-copy.",
    code: `import img2num
import numpy as np
from PIL import Image

img = np.asarray(Image.open(image_path).convert("RGBA"))
cfg = img2num.ImageToSvgConfig(kmeans={"k": 64}, min_thickness=10)
svg = img2num.image_to_svg(img, config=cfg)`,
    docs: "/docs/py",
  },
  {
    lang: "C++17",
    slug: "cpp",
    dir: "console-cpp",
    codeLang: "cpp",
    logo: logos.cpp,
    title: "console-cpp",
    desc: "The native core: step-by-step pipeline and the unified call.",
    code: `#define STB_IMAGE_IMPLEMENTATION
#include <stb/stb_image.h>
#include <img2num.h>
#include <string>

int width {0}, height {0}, channels {0};
uint8_t* image_data {stbi_load(image_path, &width, &height, &channels, 4)}; // 4 channels: RGBA

img2num::ImageToSvgConfig config;
config.kmeans.k = 32;
std::string svg {img2num::image_to_svg(image_data, width, height, config)};

stbi_image_free(image_data);`,
    docs: "/docs/cpp",
  },
  {
    lang: "C",
    slug: "c",
    dir: "console-c",
    codeLang: "c",
    logo: logos.c,
    title: "console-c",
    desc: "The C bindings with stb_image: filter, k-means, SVG output.",
    code: `#define STB_IMAGE_IMPLEMENTATION
#include <stb/stb_image.h>
#include <cimg2num.h>
#include <stdlib.h>

int width, height, channels;
uint8_t* image_data = stbi_load(image_path, &width, &height, &channels, 4); // 4 channels: RGBA

img2num_ImageToSvgConfig cfg = img2num_ImageToSvgConfig_default();
char* svg = img2num_image_to_svg(image_data, width, height, &cfg);

free(svg);
stbi_image_free(image_data);`,
    docs: "/docs/c",
  },
];

/** Render an accepted project using the official example card layout. */
function CommunityProjectCard({ project }) {
  const screenshot = useBaseUrl(project.screenshot || "/");
  const logo = useBaseUrl(project.logo || "/");
  return (
    <Card className={styles.bindingCard}>
      <span className={styles.bindingLang}>{project.binding}</span>
      <div className={showcaseStyles.projectHeader}>
        <div className={`${styles.bindingIcon} ${showcaseStyles.projectIcon}`}>
          {project.logo ? <img className={showcaseStyles.projectLogo} src={logo} alt="" width="44" height="44" loading="lazy" /> : <Code2 size={22} aria-hidden="true" />}
        </div>
        <div className={showcaseStyles.projectDetails}>
          <h3 className={styles.bindingTitle}>{project.name}</h3>
          <Link to={project.liveUrl}>{project.liveUrl}</Link>
        </div>
      </div>
      <p className={styles.bindingDesc}>{project.description}</p>
      {project.screenshot ? <img className={showcaseStyles.projectScreenshot} src={screenshot} alt={`${project.name} screenshot`} width="1200" height="675" loading="lazy" /> : null}
      <p className={showcaseStyles.projectLinks}>
        {project.sourceUrl ? <Link to={project.sourceUrl}>Source</Link> : null}
        {project.links?.map((link, index) => (
          <Link key={`${link.url}-${index}`} to={link.url}>
            {link.label}
          </Link>
        ))}
      </p>
    </Card>
  );
}

/** Render the official examples and accepted community projects. */
export default function Showcase() {
  return (
    <Layout title="Showcase" description="Runnable example applications showing how to use Img2Num in the browser (React, ESM, IIFE, UMD) and from the command line (C, C++, Python, Node.js).">
      <main>
        <BackgroundBand>
          <PageHeader
            eyebrow="upload · convert · copy the code"
            title="Showcase"
            link={{ to: "/docs", label: "All Docs" }}
            lead={
              <>
                One conversion pipeline - filter, segment, trace - run from every binding. The browser apps are live: upload a raster image, get an SVG back, and see the exact code that did it. The
                console apps run the same pipeline from the command line in <Link to="/docs/c">C</Link>, <Link to="/docs/cpp">C++</Link>, <Link to="/docs/py">Python</Link>, and{" "}
                <Link to="/docs/js">JavaScript/TypeScript</Link>. Pick whichever matches your stack and copy it as a starting point.
              </>
            }
          />
        </BackgroundBand>

        <Section>
          <SectionHeader title="Official Examples" />

          <p>Officially supported and recommended ways to use Img2Num across its available bindings.</p>

          <CardGrid size="xl" aligned>
            {apps.map((app) => (
              <Card key={app.title} id={app.slug} rows={4} className={showcaseStyles.exampleCard}>
                {/* Row 1: binding, logo and title */}
                <div className={showcaseStyles.exampleHeader}>
                  <span className={styles.bindingLang}>{app.lang}</span>
                  <div className={showcaseStyles.projectHeader}>
                    <div className={`${styles.bindingIcon} ${showcaseStyles.projectIcon}`}>
                      <img src={app.logo.src} alt={app.logo.alt} width="28" height="28" />
                    </div>
                    <div>
                      <h3 className={styles.bindingTitle}>{app.title}</h3>
                      <code>example-apps/{app.dir}</code>
                    </div>
                  </div>
                </div>

                {/* Row 2: description */}
                <p className={styles.bindingDesc}>{app.desc}</p>

                {/* Row 3: code sample, as tall as the tallest sample in its row of cards */}
                <CodeBlock language={app.codeLang} className={showcaseStyles.exampleCode}>
                  {app.code}
                </CodeBlock>

                {/* Row 4: the same links on every card; only the browser apps have a live demo */}
                <p className={showcaseStyles.projectLinks}>
                  {app.demo ? <a href={app.demo}>Live demo</a> : null}
                  <Link to={`${repoDir}/${app.dir}`}>Source</Link>
                  <Link to={app.docs}>Docs</Link>
                </p>
              </Card>
            ))}
          </CardGrid>

          <p>
            Each browser example page shows its complete code, and the plain-HTML apps are fully standalone - use your browser's <i>View Source</i> to see the whole page. All example source and build
            setup lives in{" "}
            <Link to={repoDir}>
              <code>example-apps/</code> on GitHub
            </Link>
            .
          </p>
        </Section>

        <BackgroundBand>
          <SectionHeader title="Built with Img2Num" />

          <p>Community projects created by people outside the Img2Num project. These are third-party implementations, separate from the official examples above.</p>

          <div className={showcaseStyles.submitAction}>
            <Link className={styles.btnPrimary} to="/showcase/submit">
              Submit your project <MoveRight size={15} />
            </Link>
          </div>

          {showcaseProjects.length === 0 ? (
            <p>No community projects have been listed yet. Built something with Img2Num? You can submit your project for consideration.</p>
          ) : (
            <div className={styles.bindingsGrid}>
              {showcaseProjects.map((project) => (
                <CommunityProjectCard key={project.name} project={project} />
              ))}
            </div>
          )}
        </BackgroundBand>
      </main>
    </Layout>
  );
}
