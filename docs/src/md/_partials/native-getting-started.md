import Link from "@docusaurus/Link";

{/* Shared by docs/c/index.md and docs/cpp/index.md. Props: an object from @site/src/data/nativeLibraries.js. */}

## Get started

1. Follow the <Link to={props.installationPath}>installation guide</Link> to add Img2Num as a Git submodule, from a pre-built release, or from source.
2. Write <Link to={`${props.installationPath}#3-write-your-first-program`}>your first program</Link>: a complete image-to-SVG converter.
3. Look up functions in the <Link to={props.apiReferencePath}>{props.name} API reference</Link>.

## Resources

- Example app: <Link to={props.exampleAppUrl}><code>{props.exampleApp}</code></Link>, a command-line program that runs the pipeline in one call and stage by stage.
- [Parameters shared by every binding](/docs/common-api-reference)
- Release history: the <Link to={props.changelogPath}>changelog</Link> and <Link to={props.releasesUrl}>GitHub releases</Link>.
