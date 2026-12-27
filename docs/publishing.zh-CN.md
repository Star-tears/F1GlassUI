# 将 f1glass-ui 发布到 npm

[English](publishing.md) · **简体中文** · [构建与回滚](operations.zh-CN.md) · [项目首页](../README.zh-CN.md)

## 发布范围

`f1glass-ui` 是[不带作用域的公开包](https://docs.npmjs.com/creating-and-publishing-unscoped-public-packages/)。上传后，任何人都可以下载安装包，包括组件实现、可编辑的 TSX、CSS、字体、图标、CLI、Skills 和随包文档。GitHub 仓库可以保持私有。发布流程不会部署官网。

从 `0.4.1` 起，组件库采用 [MIT 许可证](../LICENSE)。发布时保留根目录的 `LICENSE`、`licenses/` 中的[品牌资产说明](../licenses/brand.zh-CN.txt)与第三方许可，以及字体随附的 OFL 声明。官网专属图片和字标字体不随 npm 包发布。

## 一次完整的本地演练

使用 Node.js 24。`publishConfig` 指向 npm 官方源，即使默认安装源是镜像，登录和发布也要使用同一个官方地址。

```sh
npm ci
npm run verify
npm run bundle:site
version=$(node -p "require('./package.json').version")
tar -tzf "./release/${version}/f1glass-ui-${version}.tgz"
```

`verify` 执行类型检查、单元测试、构建、双语站点验收和 React 18、19 消费端验证。它最后对实际安装过的压缩包执行 `npm publish --dry-run`，检查包名、版本、公开范围、导出文件、CLI 权限和完整性。本地和普通 PR 采用离线演练，不会因仓库沿用已发布版本而失败。只有版本标签构建会在演练时查询官方源。未登录时的提示不会上传文件。`bundle:site` 把同一份包复制到 `release/<版本>/`，并生成 `SHA256SUMS`。也可在仓库的 Actions 页面手动运行 CI，从 `npm-package` 下载并解压经验证的产物。

## 首次上传

`0.3.0` 已由维护者通过 npm CLI 发布。后续版本使用下方的标签流程，无需再手动上传同一份压缩包。

## 配置 GitHub Actions 可信发布

将本次改动合入 `Star-tears/F1GlassUI` 的 `main`，确保 `.github/workflows/publish.yml` 已存在。在 npm 的 `f1glass-ui → Settings → Trusted publishing` 中添加 GitHub Actions，填写下表。按 [npm 可信发布说明](https://docs.npmjs.com/trusted-publishers/)配置，首次成功的工作流发布应在创建配置后两天内完成。如已过期，删除并重新添加。

| 字段                 | 值                                          |
| -------------------- | ------------------------------------------- |
| Organization or user | `Star-tears`                                |
| Repository           | `F1GlassUI`                                 |
| Workflow filename    | `publish.yml`                               |
| Environment name     | 留空                                        |
| Allowed actions      | 启用 `npm publish`。无需勾选 `npm dist-tag` |

GitHub 托管的发布任务通过 OIDC 申请短期凭证，无需设置 `NPM_TOKEN`。私有仓库不生成 npm provenance，工作流不会强制开启。仓库管理员可用规则集限制 `v*` 标签创建权限。不要把 npm 登录令牌、验证码或用户级 `.npmrc` 提交到 Git。

## 后续版本

- PR 和手动运行 CI 会验证并归档。推送到 `main` 还会部署官网。它们没有发布用的 `id-token: write` 权限。
- 如需演练发布，在 `main` 上手动运行 **Publish to npm**。它会下载并核对 CI 产物，执行 `npm publish --dry-run --offline`，不会申请 OIDC 凭证或上传包。
- 维护者在已合并、已验证的提交上创建与 `package.json` 一致的标签，例如 `v0.4.1`。推送标签会触发真实发布。版本不匹配会在上传前失败。
- 发布工作流复用完整 CI。单独的发布任务只下载当前运行的压缩包，核对文件名和 SHA-256 后执行 `npm publish`。正式版本使用 `latest`，预发布版本如 `v0.4.1-beta.1` 使用 `next`。

发布后，`Verify public npm download` 会通过发布标签从官方源拉取包并校验 SHA-256。npm 处理期间可能会暂时返回旧版本，工作流会等待并重试。手动演练已发布的版本时，勾选 `verify_public_package` 可执行相同的只读检查。

更新补丁版本时，先运行 `npm version patch --no-git-tag-version`，更新版本记录，提交清单和锁文件并合入主线。确认 `HEAD` 是通过 CI 的待发布提交，再推送对应标签。

```sh
version=$(node -p "require('./package.json').version")
git tag -a "v$version" -m "Release $version"
git push origin "v$version"
```

如果流程失败，请先查看 Actions 日志和 `npm view` 的结果。认证失败时检查工作流文件名、仓库名大小写、权限和配置有效期。若版本已存在，请发布新补丁，避免重复发布或移动旧标签。
