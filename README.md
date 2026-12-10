# 袁烨 · 交互设计作品集 2026

> 在线访问：[https://ymataz.github.io/](https://ymataz.github.io/)

SUTD 人本设计硕士（2026.08 毕业），主投**交互设计师**（信息架构 · 复杂流程 · 异常与状态定义），延伸覆盖 **UI 量化规范** 与 **AI 协同前端原型**。

## 技术栈与架构特性

- **框架与工具链**：React 19 + TypeScript + Vite 7 + Tailwind CSS v4 + React Router v7 + GSAP ScrollTrigger + Phosphor Icons
- **瑞士国际主义纯无衬线体系**：自托管 `Instrument Sans` / `IBM Plex Mono` 搭配跨平台无衬线中文栈；全量文本采用经预计算的实色 Hex Token（最低对比度 5.79:1 ≥ WCAG AA），严格双字重（400/700）、`0px` 直角几何与 ≤ 8% 单点朱红（`#A6342B`）面积预算。
- **三层 2.5D 景深与交互体验**：首屏 3 平面 Z-Sandwiched 建筑日光景深、粘性章节叙事、原位可交互图钉解剖、EODD 黑盒/四字段轨迹模拟器、minimal-design 反模式实验室、KKH 七帧分镜步进器、高清图版 1:1 灯箱与顶部实时「12 栏栅格 / 规则自检」工具。

## 本地开发与校验

```bash
npm install
npm run dev          # 启动本地开发服务器
npm run check:copy   # 口径红线与隐私泄露扫描
npm run build        # TypeScript 校验与 Vite 生产打包
npm run preview      # 本地预览 dist/ 产物
```

## 自动化部署

通过 `.github/workflows/deploy.yml` 在推送至 `main` 分支后自动完成红线扫描、生产构建并部署至 GitHub Pages；内置 `public/404.html` 支持 SPA 子路由直接访问与刷新。
