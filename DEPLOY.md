# 李涛动态作品集网站 — 本地预览与一键部署指南

## 1. 本地随时打开预览
- **方式一（含 3D 工作室推荐）**：直接双击根目录下的 `双击启动作品集(含3D).command`，会自动启动本地 HTTP 服务并打开浏览器访问 `http://127.0.0.1:8766/`。
- **方式二（免服务直开，跳过 3D）**：直接双击根目录下的 `双击打开作品集.html` 或 `site/my-3d-portfolio/index.html`，即可离线浏览全部 **680 件**作品（注：浏览器 `file://` 协议会拦截 GLB / HDR 模型加载）。
- **方式三（手动启动本地 HTTP 服务）**：
  ```bash
  cd site/my-3d-portfolio && python3 -m http.server 8766
  ```
  浏览器访问 `http://localhost:8766`。

## 2. 一键静态部署上线
`site/my-3d-portfolio/` 目录已是**完全独立自包含**的静态生产包（含视网膜级高清 WebP、高速缩略图、压缩后的 3D 模型与内置解码器、微信二维码及 PDF 作品集）：

- **GitHub Pages / Cloudflare Pages / Netlify / EdgeOne Pages**：
  推送至 GitHub 仓库或直接部署 `site/my-3d-portfolio/` 目录即可（若手动拖拽上传，请勿包含本地备份目录 `backup_models/`）。
- **Vercel CLI 一键发布**：
  ```bash
  npx vercel deploy ./site/my-3d-portfolio --prod
  ```

## 3. 3D 模型备份与优化说明
- `models/` 下的 `.glb` 模型已通过 `gltf-transform` 压缩（Meshopt 网格压缩 + WebP 贴图，最大边长 1024px），`studio.hdr` 已优化为轻量化环境贴图；解码器已内置于 `js/vendor/three/libs/meshopt_decoder.module.js`，无需外网 CDN。
- 原始未压缩文件已备份在 `backup_models/`（已通过 `.gitignore` 排除，不会提交到 GitHub）。

## 4. 后续新增设计作品如何自动更新？
将新的 `.jpg` / `.png` 作品放入对应的 `贴片/`、`战报/`、`海报/` 或 `六周年/` 文件夹后，在终端运行：
```bash
python3 scripts/build_portfolio_assets.py
```
脚本会自动识别年份、频道、品牌与长图比例，重新生成高速缩略图与 `site/my-3d-portfolio/data/works-data.js` 索引数据（不会修改任何原始设计图）。
