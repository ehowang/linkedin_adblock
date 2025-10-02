# Blur Ads on LinkedIn（非官方）

[English](README.md) | [中文](README.zh.md)

> 这是一个视觉辅助工具，通过模糊 LinkedIn 上的推广内容来减少干扰，并不会绕过或干预 LinkedIn 的广告机制。

## 功能特点

- 🚫 **模糊推广内容**：识别推广职位卡片、动态和横幅广告，在页面上叠加模糊效果，改善浏览体验。
- 🎚️ **模糊强度可调**：在弹出窗口中直接设置模糊范围（2-15px）。
- 🔄 **实时更新**：利用 MutationObserver，在 LinkedIn 单页应用动态加载内容时持续应用模糊。
- 🧭 **覆盖的 LinkedIn 页面**：启用后可在动态、职位、消息、我的人脉、通知、个人资料及其他 LinkedIn 页面运行。
- 📴 **快速开关**：随时通过弹出窗口启用或停用模糊效果。

## 非官方与隐私说明

- 非官方项目，与 LinkedIn 无任何创建、合作或背书关系。
- 仅在你访问的 LinkedIn 域名上运行。
- 所有逻辑均在本地浏览器内处理，不会收集或传输任何个人数据。
- 设置保存在你的 Chrome 同步存储中。
- 使用本工具时，请遵守 LinkedIn 的服务条款。

同样的说明已内置于扩展中，可在弹出窗口点击 **Help & Legal** 随时查看。

## 默认关键字

扩展默认会搜索以下关键字：

- **英文**：promoted, sponsored, advertisement, ads by
- **中文**：广告, 推广, 赞助

如果需要支持更多语言或短语，可在加载未打包扩展前，修改 `content.js` 中的 `keywords` 数组（以及 `background.js`、`popup.js` 中对应的默认值）。

## 安装

### 从源码安装

1. 克隆或下载此仓库
2. 打开 Chrome，访问 `chrome://extensions/`
3. 在右上角开启“开发者模式”
4. 点击“加载已解压的扩展程序”，选择本扩展目录
5. 扩展加载后即可使用

### Chrome 网上应用店

*即将上线...*

## 使用方法

1. **安装扩展**：按上述步骤加载扩展
2. **打开 LinkedIn**：扩展会在 LinkedIn 页面自动激活
3. **使用弹出窗口**：
   - 切换模糊效果启用/停用
   - 调整模糊强度（2-15px）
   - 打开 Help & Legal 或 GitHub 快捷链接

## 目录结构

```
linkedin_adblock/
├── manifest.json          # 扩展配置
├── content.js             # 检测与模糊的主内容脚本
├── background.js          # 管理扩展的 Service Worker
├── styles.css             # 模糊效果与样式
├── popup.html             # 弹出窗口界面
├── popup.css              # 弹出窗口样式
├── popup.js               # 弹出窗口逻辑
├── help.html              # 扩展内的 Help & Legal 页面
├── icons/                 # 扩展图标
│   ├── icon16.png
│   ├── icon48.png
│   ├── icon128.png
│   └── icon.svg
└── README.md              # 英文说明
```

## 工作原理

1. **内容检测**：扩展通过以下方式扫描 LinkedIn 页面中的推广内容：
   - 针对预设关键字进行文本分析
   - 检查广告相关的 DOM 属性
   - 匹配 LinkedIn 特定的职位卡片和动态元素

2. **应用模糊**：检测到推广内容时：
   - 根据当前设置的强度应用模糊滤镜
   - 如手动启用 `showIndicators` 设置，可显示提示标记
   - 鼠标悬停时暂时降低模糊，便于预览被隐藏的内容

3. **动态更新**：扩展使用 MutationObserver：
   - 监测滚动加载、SPA 导航等新内容
   - 处理页面上的动态更新
   - 确保页面切换后仍保持视觉过滤效果

## 高级配置

设置保存在 Chrome 同步存储中。开发者可通过后台控制台等方式手动修改 `showIndicators`、`activePages` 或自定义关键字，并在修改后重新加载扩展。

## 开发流程

1. 修改源码
2. 在 `chrome://extensions/` 中重新加载扩展
3. 在 LinkedIn 页面上测试
4. 提交 Pull Request

### 测试建议

- 在不同类型的 LinkedIn 页面（职位、动态、个人资料等）测试
- 验证多语言关键字的检测效果
- 检查在大页面上的性能表现
- 测试设置在浏览器会话之间的持久性

## 许可协议

本项目使用 MIT 许可证，详情请参见 LICENSE 文件。

## 免责声明

Blur Ads on LinkedIn 为非官方视觉工具，与 LinkedIn 无关。请在遵守 LinkedIn 服务条款的前提下合理使用。
