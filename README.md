<p align="center">
  <h1>UniPM</h1>
  <p>高校科研项目全生命周期管理平台</p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vuedotjs" />
  <img src="https://img.shields.io/badge/Vite-7.2-646CFF?logo=vite" />
  <img src="https://img.shields.io/badge/Element_Plus-2.12-409EFF?logo=element" />
  <img src="https://img.shields.io/badge/ECharts-6.0-AA344D" />
</p>

---

## 这是什么

UniPM 解决一个具体的痛点：**高校院系的科研项目从申报、审批到经费拨付，流程长、角色多、纸质材料满天飞**。

它把整个流程搬上线：老师在线申报项目 → 管理员集中审批 → 经费分阶段划拨 → 全程日志可追溯。双角色（普通教师 / 院系管理员）共用一套系统，各自看到不同的工作台。

---

## 核心流程

```
申报提交 → 立项审批 → 经费申请 → 经费审批 → 在研跟踪 → 结项归档
```

| 阶段 | 教师端 | 管理员端 |
|------|--------|----------|
| 项目申报 | 填写项目信息、预算明细 | — |
| 立项审批 | 查看进度 | 通过 / 驳回（附原因） |
| 经费管理 | 按阶段申请经费 | 审批金额、查看汇总 |
| 在研管理 | 查看进行中项目 | 全局项目视图、分类统计 |
| 日志追溯 | — | 项目 & 经费操作全记录 |

---

## 项目结构

```
src/
├── api/                # 接口层（按模块拆分）
│   ├── admin.js        #   管理员接口
│   ├── funds.js        #   经费相关接口
│   ├── home.js         #   首页数据
│   ├── login.js        #   登录 & 公钥获取
│   ├── project.js      #   项目 CRUD
│   └── teacher.js      #   教师端接口
├── components/         # 可复用组件
├── router/             # 路由 & JWT 权限守卫
├── utils/              # 工具（axios 封装、RSA 加密）
├── views/              # 页面
│   ├── Login.vue               #   登录
│   ├── Home.vue                #   教师仪表盘
│   ├── NewProject.vue          #   项目申报
│   ├── IngView.vue             #   在研项目
│   ├── FinishedView.vue        #   已结项
│   ├── UpassedView.vue         #   未通过
│   └── admin/
│       ├── AdminHome.vue               #   管理员仪表盘
│       ├── AdminProjectsApproval.vue   #   立项审批
│       ├── AdminFundsApproval.vue      #   经费审批
│       ├── AdminProjectsView.vue       #   项目管理
│       ├── AdminBudget.vue             #   预算概览
│       ├── AdminFundsLog.vue           #   经费日志
│       ├── AdminProjectsLog.vue        #   项目日志
│       └── AdminAccount.vue            #   账号管理
└── main.js
```

---

## 技术选型

| 类别 | 选型 | 说明 |
|------|------|------|
| 框架 | Vue 3 (Composition API) | `<script setup>` 风格 |
| 构建 | Vite 7 | 秒级热更新 |
| UI | Element Plus | 企业级组件，中文优先 |
| 图表 | ECharts 6 | 仪表盘数据可视化 |
| HTTP | Axios | 统一拦截、Token 注入 |
| 加密 | JSEncrypt | 登录密码 RSA 非对称加密 |
| 路由 | Vue Router 4 | JWT 解析 + 角色守卫 |
| 国际化 | Element Plus 中文包 | zhCn locale |

---

## 启动

```bash
# 1. 克隆
git clone https://github.com/coconut47/UniPM-web.git
cd UniPM-web

# 2. 安装
npm install

# 3. 启动（默认 http://localhost:5174）
npm run dev

# 4. 打包
npm run build
```

> 需要配合后端服务使用。后端仓库：[UniPM-service](https://github.com/coconut47/UniPM-service)

---

## 设计决策

**为什么用 JWT 而不是 Session？**
前后端分离部署，JWT 无需服务端存储会话，Token 中携带 `userType` 字段，前端路由守卫直接解析判断角色，减少一次查库请求。

**为什么 RSA 加密密码？**
登录时密码明文不出现在网络传输中。前端启动时从后端获取公钥，每次加密混入随机串 + 时间戳，防止重放。

**为什么管理员和教师共用前端？**
避免维护两套代码。通过路由守卫 + 条件渲染区分视图，`/layout` 和 `/adminLayout` 各自独立布局。

---

## 相关仓库

| 仓库 | 说明 |
|------|------|
| [UniPM-service](https://github.com/coconut47/UniPM-service) | Java 后端服务 |
