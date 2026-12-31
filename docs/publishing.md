# Publish f1glass-ui to npm

**English** · [简体中文](publishing.zh-CN.md) · [Operations](operations.md) · [README](../README.md)

## Distribution

`f1glass-ui` is an [unscoped public package](https://docs.npmjs.com/creating-and-publishing-unscoped-public-packages/). Anyone can download the published archive, including the implementations, editable TSX, styles, fonts, icons, CLIs, skills and packaged docs. GitHub can remain private. This workflow does not deploy the website.

Starting with `0.4.1`, the library uses the [MIT License](../LICENSE). Keep `LICENSE`, the [brand policy](../licenses/brand.txt), third-party notices in `licenses/` and the OFL notices for the bundled fonts in every release. Site artwork and the wordmark font stay outside the npm package.

## Rehearse locally

Use Node.js 24. The manifest targets the npm public registry. Use that same registry for login and publishing even when a mirror is configured for installation.

```sh
npm ci
npm run verify
npm run bundle:site
version=$(node -p "require('./package.json').version")
tar -tzf "./release/${version}/f1glass-ui-${version}.tgz"
```

`verify` checks types, tests, builds, the bilingual site and React 18 and 19 consumer projects. Its final step runs `npm publish --dry-run` on the tested archive and checks metadata, exports, executable permissions and integrity. Local and PR dry runs are offline so checks can still run against the last released version. A tag build checks the live registry. A login warning during the dry run does not upload the package. `bundle:site` copies the same archive into `release/<version>/` and creates `SHA256SUMS`. Alternatively, run CI manually under Actions and extract the `npm-package` artifact.

## First upload

A maintainer published `0.3.0` with the npm CLI. Use the tag workflow below for subsequent versions. Each version is published only once.

## Configure GitHub Actions as a trusted publisher

Merge the changes into `main` of `Star-tears/F1GlassUI` so `.github/workflows/publish.yml` is present. In npm, open `f1glass-ui → Settings → Trusted publishing` and add GitHub Actions. See [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/). Complete the first successful workflow publication within two days of creating the configuration. If it expires, remove it and add it again.

| Field                | Value                                                         |
| -------------------- | ------------------------------------------------------------- |
| Organization or user | `Star-tears`                                                  |
| Repository           | `F1GlassUI`                                                   |
| Workflow filename    | `publish.yml`                                                 |
| Environment name     | Leave blank                                                   |
| Allowed actions      | Enable `npm publish`. No `npm dist-tag` permission is needed. |

The GitHub-hosted publish job uses OIDC for short-lived credentials and needs no `NPM_TOKEN`. The workflow leaves automatic provenance to npm, which skips it for private repositories. Consider restricting creation of `v*` tags with a repository ruleset. Keep tokens, one-time codes and user-level `.npmrc` files out of Git.

## Subsequent releases

- Pull requests, pushes to `main` and manual CI runs verify and archive the package without `id-token: write`. Only pushes to `main` also deploy the website.
- To rehearse the release job, run **Publish to npm** manually on `main`. It downloads and checks the CI artifact and runs `npm publish --dry-run --offline` without OIDC or an upload.
- Create a version tag such as `v0.4.2` on a reviewed commit. Pushing that tag triggers a real publish. It must match `package.json` exactly, including the leading `v` in the tag.
- The workflow runs CI again. An isolated job downloads the tarball from this run, checks its filename and SHA-256 digest, then publishes it. Stable versions use `latest` and prereleases such as `v0.4.2-beta.1` use `next`.

After publication, `Verify public npm download` fetches the package from the registry by dist-tag and checks its SHA-256 digest. The job retries while npm processes the release. Select `verify_public_package` during a manual rehearsal to run the same read-only check for a version already on npm.

For a patch, run `npm version patch --no-git-tag-version`, update the release notes and merge the manifest and lockfile changes. Confirm that `HEAD` is the intended commit and CI passed before pushing the tag.

```sh
version=$(node -p "require('./package.json').version")
git tag -a "v$version" -m "Release $version"
git push origin "v$version"
```

If publishing fails, inspect the Actions log and the registry before retrying. Check workflow filename, repository capitalization, allowed actions and expiration for authentication errors. If the version exists, ship a new patch and preserve the old tag.
