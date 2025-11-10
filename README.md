# 前言

在移动端业务开发中，自动获取和手动选取地理位置是常见需求，通常需要集成高德、百度等第三方地图服务。虽然现有项目已具备相关功能实现，但在新项目中集成时，仍需要从已有代码中剥离功能模块，并完成 Key 申请等配置工作，整个过程较为繁琐。因此，我将该功能封装为独立组件，旨在帮助开发者快速复用，减少重复开发工作。 
由于高德地图服务需要配置在域名（IP地址不支持）白名单下，所以只能使用个人域名https://frogo.cn/amap-location/

# AmapLocation 组件库

高德地图地理位置获取和地址选择组件，整合了自动定位、地图展示和地址联想输入功能。组件采用一体化设计，默认显示地址文本，点击后打开地图选择面板。

> **⚠️ 重要提示**
> 
> 1. **PC 端浏览器要求**：如果在 PC 端体验 demo，**必须使用 Edge 浏览器**，Chrome 浏览器无法获取定位信息。如果使用 Chrome 浏览器，组件将只能通过 IP 定位获取大致位置，无法获取精确的地理位置。
> 
> 2. **域名白名单配置**：**必须**在高德后台应用管理中绑定域名白名单（**IP 地址不行,不知道什么原因**），否则功能不完整。请确保在配置 Key 时正确设置域名白名单，例如：`https://yourdomain.com` 或 `https://*.yourdomain.com`。
   ![高德地图 Key 配置界面](./public/images/amap-key-config.png)
## 功能特性

- ✅ **自动定位**：组件挂载时自动获取当前位置（支持精确定位和IP定位备选）
- ✅ **地址文本显示**：默认显示当前定位地址，支持点击打开地图选择面板
- ✅ **内置地图面板**：点击地址文本后，从底部弹出地图选择面板
- ✅ **地址联想输入**：输入框支持高德地图地址自动补全下拉
- ✅ **地图点击选择**：点击地图可选择位置并自动逆地理编码
- ✅ **重新定位功能**：在地图面板中可重新定位，自动更新地图和输入框
- ✅ **地址格式化**：支持多种地址显示格式（city/city-district/city-district-street/full）
- ✅ **SDK 单例管理**：自动管理 AMap SDK 初始化，避免重复加载

## 安装

### 标准安装
```bash
# 使用 npm
npm install @smart-city-platform/amap-location

# 使用 yarn
yarn add @smart-city-platform/amap-location

# 使用 pnpm （推荐）
pnpm add @smart-city-platform/amap-location
```

### 私有仓库安装
如果通过标准方式无法下载，请使用以下方式：

1. 直接安装：
```bash
npm install @smart-city-platform/amap-location --registry=https://depend.iflytek.com/artifactory/api/npm/npm-repo/
```

2. 配置 .npmrc：
如果项目中已存在 `.npmrc` 文件，请添加以下配置：
```ini
@smart-city-platform:registry=https://depend.iflytek.com/artifactory/api/npm/npm-repo/
```

## 组件注册

### 全局注册
在项目的入口文件（如 `main.ts`）中注册组件：

基础依赖（必需）
```typescript
import { createApp } from 'vue'
import App from './App.vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import Vant from 'vant'
import 'vant/lib/index.css'

const app = createApp(App)

// 注册基础依赖
app.use(ElementPlus)
app.use(Vant)
```

AmapLocation 组件引入
```typescript
import { AmapLocation } from '@smart-city-platform/amap-location'
import '@smart-city-platform/amap-location/dist/amap-location.css'

app.component('AmapLocation', AmapLocation)
```

亦可
```typescript
import AmapLocation from '@smart-city-platform/amap-location'
import '@smart-city-platform/amap-location/dist/amap-location.css'

app.use(AmapLocation)
```

### 局部注册
在需要使用组件的 Vue 文件中局部注册：

```vue
<template>
  <AmapLocation
    :amap-key="amapKey"
    :security-js-code="securityJsCode"
    address-format="full"
    @location-change="handleLocationChange"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { AmapLocation } from '@smart-city-platform/amap-location'
import type { LocationResult } from '@smart-city-platform/amap-location'
import '@smart-city-platform/amap-location/dist/amap-location.css'

// 高德地图配置
const amapKey = ref('your-amap-key')
const securityJsCode = ref('your-security-js-code')

// 处理位置变更
const handleLocationChange = (location: LocationResult) => {
  console.log('位置变更:', location)
  // 保存坐标等信息
  if (location.lat && location.lng) {
    const locationData = {
      latitude: location.lat,
      longitude: location.lng,
      address: location.address,
      formattedAddress: location.formattedAddress,
      province: location.province,
      city: location.city,
      district: location.district,
      timestamp: Date.now(),
    }
    localStorage.setItem('user_location', JSON.stringify(locationData))
  }
}
</script>
```

## 使用方法

### 基础使用

```vue
<script setup lang="ts">
import { AmapLocation } from '@smart-city-platform/amap-location'
import type { LocationResult } from '@smart-city-platform/amap-location'
import '@smart-city-platform/amap-location/dist/amap-location.css'

// 高德地图配置（通过 props 或 window.config 配置）
const amapKey = 'your-amap-key'
const securityJsCode = 'your-security-js-code'

// 处理位置变更
function handleLocationChange(location: LocationResult) {
  console.log('位置变更:', location)
  // 保存坐标等信息
}

// 处理自动定位成功
function handleLocationSuccess(location: LocationResult) {
  console.log('定位成功:', location)
}

// 处理地址选择完成
function handleLocationSelect(location: LocationResult) {
  console.log('地址选择确认:', location)
}
</script>

<template>
  <AmapLocation
    :amap-key="amapKey"
    :security-js-code="securityJsCode"
    address-format="full"
    @location-success="handleLocationSuccess"
    @location-error="handleLocationError"
    @location-change="handleLocationChange"
    @select="handleLocationSelect"
  />
</template>
```

### 完整示例

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { AmapLocation } from '@smart-city-platform/amap-location'
import type { LocationResult } from '@smart-city-platform/amap-location'
import '@smart-city-platform/amap-location/dist/amap-location.css'

const amapLocationRef = ref<InstanceType<typeof AmapLocation> | null>(null)

// 高德地图配置
const amapKey = 'your-amap-key'
const securityJsCode = 'your-security-js-code'

// 地址显示格式配置
const locationDisplayFormat = ref<'city' | 'city-district' | 'city-district-street' | 'full'>('full')

// 处理位置变更（包括自动定位和手动选择）
function handleLocationChange(locationResult: LocationResult) {
  // 保存地理位置信息到本地存储
  if (locationResult.lat && locationResult.lng) {
    const locationData = {
      latitude: locationResult.lat,
      longitude: locationResult.lng,
      address: locationResult.address,
      formattedAddress: locationResult.formattedAddress,
      province: locationResult.province,
      city: locationResult.city,
      district: locationResult.district,
      timestamp: Date.now(),
    }
    localStorage.setItem('user_location', JSON.stringify(locationData))
  }
}

// 处理自动定位成功
function handleLocationSuccess(locationResult: LocationResult) {
  handleLocationChange(locationResult)
}

// 处理自动定位失败
function handleLocationError(error: Error) {
  console.error('定位失败:', error)
}

// 处理IP定位成功（备选方案）
function handleIPLocationSuccess(locationResult: LocationResult) {
  handleLocationChange(locationResult)
}

// 处理地址选择完成
function handleLocationSelect(locationResult: LocationResult) {
  handleLocationChange(locationResult)
}

// 获取本地存储的地理位置信息
function getStoredLocation() {
  const stored = localStorage.getItem('user_location')
  if (stored) {
    try {
      return JSON.parse(stored)
    }
    catch {
      return null
    }
  }
  return null
}
</script>

<template>
  <div>
    <AmapLocation
      ref="amapLocationRef"
      :amap-key="amapKey"
      :security-js-code="securityJsCode"
      :address-format="locationDisplayFormat"
      @location-success="handleLocationSuccess"
      @location-error="handleLocationError"
      @ip-location-success="handleIPLocationSuccess"
      @location-change="handleLocationChange"
      @select="handleLocationSelect"
    />
  </div>
</template>
```

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| amapKey | 高德地图 API Key（优先使用，如果未提供则从 window.config.mapConfig.amapKey 读取） | `string` | - |
| securityJsCode | 高德地图安全密钥（优先使用，如果未提供则从 window.config.mapConfig.securityJsCode 读取） | `string` | - |
| autoLocation | 是否自动获取当前位置（组件挂载时） | `boolean` | `true` |
| placeholder | 地址输入框占位符 | `string` | `'可以输入中文地址进行搜索'` |
| inputId | 输入框ID（用于 Autocomplete 绑定） | `string` | `'amap-location-input'` |
| mapId | 地图容器ID | `string` | `'amap-location-map'` |
| mapHeight | 地图容器高度 | `string` | `'calc(70vh - 100px)'` |
| zoom | 地图缩放级别 | `number` | `13` |
| allowMapClick | 是否允许点击地图选择位置 | `boolean` | `true` |
| addressFormat | 地址显示格式 | `'city' \| 'city-district' \| 'city-district-street' \| 'full'` | `'full'` |

## Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| location-success | 自动定位成功 | `(location: LocationResult)` |
| location-error | 自动定位失败 | `(error: Error)` |
| ip-location-success | IP定位成功（作为精确定位的备选方案） | `(location: LocationResult)` |
| location-change | 位置信息变更（包括自动定位和手动选择） | `(location: LocationResult)` |
| select | 地址选择完成（在弹窗中点击确认后） | `(result: LocationResult)` |

## Methods (通过 ref 调用)

| 方法名 | 说明 | 参数 | 返回值 |
|--------|------|------|--------|
| getCurrentLocation | 手动触发定位 | - | `Promise<LocationResult \| null>` |
| setLocation | 设置地图中心点和标记 | `(lng: number, lat: number)` | `void` |
| getSelectedLocation | 获取当前选择的位置 | - | `LocationResult \| null` |
| openPicker | 打开地图选择面板 | - | `void` |
| closePicker | 关闭地图选择面板 | - | `void` |

## 数据结构

### LocationResult

```typescript
interface LocationResult {
  lng: number // 经度
  lat: number // 纬度
  address: string // 完整地址
  formattedAddress?: string // 格式化地址（根据 addressFormat 格式化）
  province?: string // 省份
  city?: string // 城市
  district?: string // 区县
  provinceCode?: string // 省份编码
  cityCode?: string // 城市编码
  districtCode?: string // 区县编码
  street?: string // 街道
  town?: string // 乡镇
}
```

## 地址格式说明

- `city`: 仅城市（如：合肥）
- `city-district`: 城市+区（如：合肥蜀山区）
- `city-district-street`: 城市+区+街道（如：合肥蜀山区永和路）
- `full`: 完整地址（如：安徽省合肥市蜀山区高新技术产业开发区永和路235号）

## 组件工作流程

1. **组件挂载**：
   - 自动初始化高德地图 SDK（单例模式）
   - 如果 `autoLocation` 为 `true`，自动获取当前位置
   - 显示定位状态和地址文本

2. **打开地图面板**：
   - 点击地址文本，从底部弹出地图选择面板
   - 自动初始化地图和地址输入框
   - 如果已有定位信息，地图会定位到当前位置

3. **地址选择**：
   - **方式一**：输入地址，从下拉列表选择
   - **方式二**：直接点击地图选择位置
   - 选择后，地址会自动回填到输入框，地图会显示标记

4. **重新定位**：
   - 点击"重新定位"按钮（带图标）
   - 重新获取当前位置
   - 自动更新地图中心点和输入框

5. **确认选择**：
   - 点击"确认"按钮，保存选择的位置
   - 触发 `select` 和 `location-change` 事件
   - 关闭地图面板，更新显示的地址文本

## 配置说明

### SDK 配置

组件支持通过 `amapKey` 和 `securityJsCode` props 传入配置，同时也支持通过 `window.config.mapConfig` 全局配置。如果不传 props，组件会自动从 `window.config.mapConfig` 读取配置。

#### 通过 Props 传入配置（推荐）

```vue
<template>
  <AmapLocation
    :amap-key="'your-amap-key'"
    :security-js-code="'your-security-js-code'"
    @location-change="handleLocationChange"
  />
</template>
```

#### 通过 window.config 全局配置

```typescript
// 在 window.config 中配置
window.config = {
  mapConfig: {
    amapKey: '您的高德地图Key',
    securityJsCode: '您的安全密钥'
  }
}
```

### ⚠️ 重要：如何获取高德地图 Key 和安全密钥

组件需要高德地图 API Key 和安全密钥才能正常工作。请按照以下步骤获取：

1. **访问高德开放平台**
   - 前往 [https://lbs.amap.com](https://lbs.amap.com) 注册并登录账号

2. **创建应用**
   - 在"我的应用"中创建新应用
   - 选择"Web端（JS API）"类型

3. **配置白名单（重要）**
   - 在应用配置中设置白名单
   - **必须绑定域名**（IP 地址不行），否则功能不完整
   - 添加部署的 H5 应用的域名
   - 例如：`https://yourdomain.com` 或 `https://*.yourdomain.com`
   - 配置界面示例：
   
   ![高德地图 Key 配置界面](./public/images/amap-key-config.png)
   
   > **注意**：上图中可以看到"域名白名单"配置项，必须填写完整的域名，不能使用 IP 地址。

4. **获取 Key 和安全密钥**
   - 创建应用后，在应用详情中可以看到 `Key` 和 `安全密钥（securityJsCode）`
   - 将这两个值配置到组件中（通过 props 或 window.config）

> **注意事项：**
> - 安全密钥（securityJsCode）必须在 SDK 加载之前配置
> - 如果两种方式都未配置，组件会抛出错误提示
> - 建议在生产环境中将 key 配置在环境变量或后端配置中，避免直接暴露在前端代码

### 依赖说明

组件依赖以下库：

- `vue`: Vue 3 框架（必需）
- `element-plus`: Element Plus UI 组件库（必需）
- `vant`: Vant UI 组件库（必需，用于弹窗、按钮、图标等）
- `@amap/amap-jsapi-loader`: 高德地图 JS API 加载器（必需，用于加载高德地图 SDK）

> **注意**：这些依赖需要在使用组件前安装并注册到项目中。

## 注意事项

1. **SDK 配置**：需要确保 `window.config.mapConfig` 中有正确的 `amapKey` 和 `securityJsCode`
2. **定位权限**：自动定位需要浏览器位置权限，如果用户拒绝，会使用IP定位作为备选方案
3. **组件单例**：SDK 会自动管理，多次使用组件不会重复加载 SDK
4. **弹窗高度**：地图面板默认高度为 `70vh`，可通过 `mapHeight` prop 自定义
5. **地图初始化**：地图会在弹窗打开时才初始化，避免不必要的资源消耗
6. **本地存储**：地理位置信息建议存储在 `localStorage` 中，而不是全局状态管理中

## 样式定制

组件使用 scoped 样式，如需自定义样式，可以通过以下 CSS 变量或类名：

- `.amap-location-display`: 地址文本显示区域
- `.amap-location-container`: 组件容器
- `.location-picker-container`: 地图面板容器
- `.amap-location-confirm-buttons`: 底部按钮区域

## 示例场景

### 场景1：用户主页定位显示

```vue
<script setup lang="ts">
import { AmapLocation } from '@smart-city-platform/amap-location'
import type { LocationResult } from '@smart-city-platform/amap-location'
import '@smart-city-platform/amap-location/dist/amap-location.css'

const handleLocationChange = (location: LocationResult) => {
  console.log('位置变更:', location)
}
</script>

<template>
  <div class="home-header">
    <AmapLocation
      :amap-key="'your-amap-key'"
      :security-js-code="'your-security-js-code'"
      address-format="city-district"
      @location-change="handleLocationChange"
    />
  </div>
</template>
```

### 场景2：需要手动触发定位

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { AmapLocation } from '@smart-city-platform/amap-location'
import type { LocationResult } from '@smart-city-platform/amap-location'
import '@smart-city-platform/amap-location/dist/amap-location.css'

const amapLocationRef = ref<InstanceType<typeof AmapLocation> | null>(null)

async function refreshLocation() {
  if (amapLocationRef.value) {
    await amapLocationRef.value.getCurrentLocation()
  }
}
</script>

<template>
  <div>
    <AmapLocation
      ref="amapLocationRef"
      :amap-key="'your-amap-key'"
      :security-js-code="'your-security-js-code'"
    />
    <button @click="refreshLocation">
      刷新定位
    </button>
  </div>
</template>
```

## 技术栈

- Vue 3 + TypeScript
- Vite
- Element Plus
- Vant
- 高德地图 JS API

## 许可证

MIT
