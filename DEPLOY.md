# 📦 智能衣橱小程序 - 部署指南

## 🌐 方式一: GitHub Pages 部署(推荐)

### 步骤1: 创建 GitHub 仓库
1. 访问 https://github.com/new
2. 填写仓库信息:
   - Repository name: `wardrobe-app`
   - Description: 智能衣橱管理小程序
   - 选择 `Public`(公开)
3. 点击 `Create repository`

### 步骤2: 上传项目文件
**方法A: 网页上传(最简单)**
1. 在仓库页面点击 `uploading an existing file`
2. 将本地 `wardrobe-app` 文件夹内的所有文件拖入上传区
3. 填写 Commit message: `初始提交`
4. 点击 `Commit changes`

**方法B: Git 命令行**
```bash
cd ~/.easyclaw/workspace/wardrobe-app
git init
git add .
git commit -m "初始提交"
git branch -M main
git remote add origin https://github.com/你的用户名/wardrobe-app.git
git push -u origin main
```

### 步骤3: 启用 GitHub Pages
1. 进入仓库 `Settings` → `Pages`
2. Source 选择: `main` 分支
3. 文件夹选择: `/ (root)`
4. 点击 `Save`
5. 等待1-2分钟,页面会显示访问链接

### 步骤4: 访问你的小程序
访问链接: `https://你的用户名.github.io/wardrobe-app/`

---

## 📱 方式二: 微信小程序部署

### 前期准备
1. 注册微信小程序账号: https://mp.weixin.qq.com
2. 下载微信开发者工具: https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html

### 转换步骤
**需要调整的内容:**

#### 1. 文件结构调整
```
wardrobe-app/
├── pages/
│   └── index/
│       ├── index.wxml (由 index.html 转换)
│       ├── index.wxss (由 style.css 转换)
│       └── index.js (由 app.js 转换)
├── utils/
│   └── data.js (数据管理)
├── app.json (小程序配置)
└── app.js (小程序入口)
```

#### 2. 存储方式调整
```javascript
// 原: localStorage
localStorage.setItem('key', value);

// 改为: wx.setStorageSync
wx.setStorageSync('key', value);
```

#### 3. 图片上传调整
```javascript
// 原: FileReader
const reader = new FileReader();

// 改为: wx.chooseImage
wx.chooseImage({
  count: 1,
  success: (res) => {
    const tempFilePath = res.tempFilePaths[0];
  }
});
```

#### 4. Canvas 调整
```javascript
// 原: document.getElementById('canvas')
const canvas = document.getElementById('shareCanvas');

// 改为: wx.createCanvasContext
const ctx = wx.createCanvasContext('shareCanvas');
```

**由于转换工作量较大,建议优先使用 GitHub Pages 部署网页版!**

---

## 🔧 方式三: 本地部署(开发测试)

### 方法1: Python 简易服务器
```bash
cd ~/.easyclaw/workspace/wardrobe-app
python3 -m http.server 8000
```
访问: http://localhost:8000

### 方法2: Node.js http-server
```bash
npm install -g http-server
cd ~/.easyclaw/workspace/wardrobe-app
http-server -p 8000
```
访问: http://localhost:8000

### 方法3: VS Code Live Server
1. 安装 VS Code 插件: `Live Server`
2. 右键 `index.html` → `Open with Live Server`

---

## 🎨 自定义域名(可选)

### GitHub Pages 自定义域名
1. 购买域名(阿里云/腾讯云/GoDaddy等)
2. 在域名管理后台添加 CNAME 记录:
   ```
   记录类型: CNAME
   主机记录: wardrobe (或 @)
   记录值: 你的用户名.github.io
   ```
3. 在 GitHub 仓库根目录创建 `CNAME` 文件:
   ```
   wardrobe.你的域名.com
   ```
4. 等待DNS生效(10分钟-24小时)

---

## 📊 数据迁移与备份

### 导出数据
```javascript
// 在浏览器控制台运行
const clothes = localStorage.getItem('wardrobe_data');
const outfits = localStorage.getItem('wardrobe_outfits');

const backup = {
  clothes: JSON.parse(clothes),
  outfits: JSON.parse(outfits),
  exportTime: new Date().toISOString()
};

// 下载备份文件
const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = `wardrobe_backup_${Date.now()}.json`;
a.click();
```

### 导入数据
```javascript
// 1. 上传备份文件
const fileInput = document.createElement('input');
fileInput.type = 'file';
fileInput.accept = '.json';
fileInput.onchange = (e) => {
  const file = e.target.files[0];
  const reader = new FileReader();
  reader.onload = (event) => {
    const backup = JSON.parse(event.target.result);
    localStorage.setItem('wardrobe_data', JSON.stringify(backup.clothes));
    localStorage.setItem('wardrobe_outfits', JSON.stringify(backup.outfits));
    alert('数据导入成功!请刷新页面');
  };
  reader.readAsText(file);
};
fileInput.click();
```

---

## 🔒 隐私与安全

### 数据存储位置
- **本地存储**: 所有数据保存在浏览器 localStorage
- **无服务器**: 不上传任何数据到云端
- **完全私密**: 只有你自己能看到数据

### 多设备同步(可选)
如需在多设备间同步数据,可以:

1. **定期导出备份** → 手动导入其他设备
2. **接入云存储** (需二次开发):
   - 腾讯云对象存储 COS
   - 阿里云 OSS
   - 七牛云存储

3. **使用浏览器同步**(仅限同账号):
   - Chrome: 登录 Google 账号自动同步
   - Edge: 登录 Microsoft 账号自动同步

---

## 🚀 性能优化建议

### 1. 图片压缩
- 衣物照片建议压缩到 500KB 以内
- 工具推荐: TinyPNG、Squoosh

### 2. 懒加载
```javascript
// 图片懒加载(可选)
<img loading="lazy" src="...">
```

### 3. PWA 离线可用
在根目录创建 `manifest.json`:
```json
{
  "name": "智能衣橱",
  "short_name": "衣橱",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#667eea",
  "theme_color": "#667eea",
  "icons": [
    {
      "src": "icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    }
  ]
}
```

---

## 💬 问题排查

### Q1: GitHub Pages 404 错误
- **原因**: 文件路径错误或未正确部署
- **解决**: 确认 `index.html` 在仓库根目录

### Q2: 图片显示不出来
- **原因**: 图片是 data URL,过大导致存储失败
- **解决**: 压缩图片或接入图床

### Q3: localStorage 数据丢失
- **原因**: 清理浏览器缓存导致
- **解决**: 定期导出备份

### Q4: 分享图生成失败
- **原因**: Canvas 跨域或图片加载失败
- **解决**: 确保图片是 data URL 或同域名

---

## 📧 联系与支持

- **GitHub Issues**: 提交问题和建议
- **更新日志**: 查看版本更新记录
- **功能建议**: 欢迎提交 Feature Request

---

**祝你的智能衣橱越来越丰富! 👗✨**
