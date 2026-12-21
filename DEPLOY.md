# 李涛动态作品集网站 — 本地预览与一键部署指南

## 1. 本地随时打开预览
- **方式一（免服务直接打开）**：直接双击根目录下的 `双击打开作品集.html` 或 `site/index.html`，即可在任意浏览器中离线流畅浏览全部 **631 件**作品、搜索品牌及阅读超长战报。
- **方式二（本地 HTTP 服务预览）**：
  ```bash
  cd site && python3 -m http.server 8080
  ```
  浏览器访问 `http://localhost:8080`。

## 2. 一键静态部署上线
`site/` 目录已是**完全独立自包含**的静态生产包（已将原始 1.01GB 超大印刷级 JPG 自动压缩转换为视网膜级高清 WebP 与高速缩略图，并内置微信二维码与 PDF 作品集下载源）：

- **腾讯云 EdgeOne Pages / Cloudflare Pages / Netlify Drop**：
  直接将 **`site` 文件夹** 拖拽上传至控制台即可一键生成线上分享链接。
- **Vercel CLI 一键发布**：
  ```bash
  npx vercel deploy ./site --prod
  ```

## 3. 后续新增设计作品如何自动更新？
将新的 `.jpg` / `.png` 作品放入对应的 `贴片/`、`战报/`、`海报/` 或 `六周年/` 文件夹后，在终端运行：
```bash
python3 scripts/build_portfolio_assets.py
```
脚本会自动识别年份、频道、品牌与长图比例，重新生成高速缩略图与 `site/data/works-data.js` 索引数据（不会修改任何原始设计图）。
