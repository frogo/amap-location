<template>
  <div class="intro-container">
    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="DEMO 示例" name="demo" class="h-full">
        <div class="demo-container h-full">
          <div class="demo-header">
            <h2 class="demo-title">AmapLocation 组件演示</h2>
            <p class="demo-description">高德地图地理位置获取和地址选择组件</p>
          </div>

          <div class="demo-content">
            <!-- 浏览器检测提示 -->
            <el-alert
              v-if="showBrowserWarning"
              title="浏览器兼容性提示"
              type="warning"
              :closable="true"
              show-icon
              style="margin-bottom: 20px;"
              @close="showBrowserWarning = false"
            >
              <template #default>
                <p><strong>检测到您正在使用 {{ browserName }} 浏览器访问 PC 端页面</strong></p>
                <p>为了获得最佳体验和精确的地理位置定位，建议您使用 <strong>Edge 浏览器</strong>。</p>
                <p>如果继续使用当前浏览器，组件将只能通过 IP 定位获取大致位置，无法获取精确的地理位置信息。</p>
              </template>
            </el-alert>

            <!-- 基础使用示例 -->
            <el-card class="demo-card" shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>基础使用</span>
                </div>
              </template>
              <div class="demo-section">
                <div class="demo-location-wrapper">
                  <AmapLocation
                    ref="basicLocationRef"
                    :amap-key="amapConfig.amapKey"
                    :security-js-code="amapConfig.securityJsCode"
                    :address-format="basicAddressFormat"
                    @location-success="handleBasicLocationSuccess"
                    @location-error="handleBasicLocationError"
                    @ip-location-success="handleBasicIPLocationSuccess"
                    @location-change="handleBasicLocationChange"
                    @select="handleBasicLocationSelect"
                  />
                </div>
                
                <!-- 地理信息展示 -->
                <div v-if="basicLocation" class="location-info">
                  <div class="location-info-header">
                    <el-icon class="location-icon"><LocationFilled /></el-icon>
                    <span class="location-title">当前定位信息</span>
                  </div>
                  <el-descriptions :column="2" border>
                    <el-descriptions-item label="完整地址">
                      <span class="address-text">{{ basicLocation.address || '未获取' }}</span>
                    </el-descriptions-item>
                    <el-descriptions-item label="格式化地址">
                      <span class="address-text">{{ basicLocation.formattedAddress || '未获取' }}</span>
                    </el-descriptions-item>
                    <el-descriptions-item label="经度">
                      <code>{{ basicLocation.lng ? basicLocation.lng.toFixed(6) : '-' }}</code>
                    </el-descriptions-item>
                    <el-descriptions-item label="纬度">
                      <code>{{ basicLocation.lat ? basicLocation.lat.toFixed(6) : '-' }}</code>
                    </el-descriptions-item>
                    <el-descriptions-item label="省份">
                      {{ basicLocation.province || '-' }}
                    </el-descriptions-item>
                    <el-descriptions-item label="城市">
                      {{ basicLocation.city || '-' }}
                    </el-descriptions-item>
                    <el-descriptions-item label="区县">
                      {{ basicLocation.district || '-' }}
                    </el-descriptions-item>
                    <el-descriptions-item label="街道">
                      {{ basicLocation.street || '-' }}
                    </el-descriptions-item>
                    <el-descriptions-item label="省份编码" v-if="basicLocation.provinceCode">
                      {{ basicLocation.provinceCode }}
                    </el-descriptions-item>
                    <el-descriptions-item label="城市编码" v-if="basicLocation.cityCode">
                      {{ basicLocation.cityCode }}
                    </el-descriptions-item>
                    <el-descriptions-item label="区县编码" v-if="basicLocation.districtCode">
                      {{ basicLocation.districtCode }}
                    </el-descriptions-item>
                  </el-descriptions>
                  
                  <!-- 调试信息 -->
                  <div class="debug-info">
                    <el-collapse>
                      <el-collapse-item title="调试信息（点击展开）" name="debug">
                        <pre class="debug-json">{{ JSON.stringify(basicLocation, null, 2) }}</pre>
                      </el-collapse-item>
                    </el-collapse>
                  </div>
                </div>
                
                <!-- 定位状态提示 -->
                <div v-if="!basicLocation" class="location-status">
                  <el-alert
                    :title="basicLocationError ? '定位失败' : '等待定位中...'"
                    :type="basicLocationError ? 'error' : 'info'"
                    :closable="false"
                    show-icon
                  >
                    <template #default>
                      <p v-if="basicLocationError">
                        错误信息：{{ basicLocationError }}
                        <br>
                        请检查浏览器位置权限设置，或点击组件打开地图手动选择位置
                      </p>
                      <p v-else>
                        请允许浏览器访问位置权限，或点击组件打开地图手动选择位置
                      </p>
                    </template>
                  </el-alert>
                </div>
              </div>
            </el-card>

            <!-- 配置说明 -->
            <el-card class="demo-card" shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>高德地图 Key 配置</span>
                </div>
              </template>
              <div class="demo-section">
                <el-alert
                  title="配置说明"
                  type="info"
                  :closable="false"
                  show-icon
                  style="margin-bottom: 16px;"
                >
                  <template #default>
                    <p>组件支持通过 <code>amapKey</code> 和 <code>securityJsCode</code> props 传入配置，同时也支持通过 <code>window.config.mapConfig</code> 全局配置。</p>
                    <p><strong>如果不传 props，组件会自动从 <code>window.config.mapConfig</code> 读取配置。</strong></p>
                  </template>
                </el-alert>

                <el-alert
                  type="warning"
                  :closable="false"
                  style="margin-top: 16px;"
                >
                  <template #default>
                    <p><strong>⚠️ 重要：如何获取高德地图 Key 和安全密钥</strong></p>
                    <ol>
                      <li>
                        <strong>访问高德开放平台</strong>：前往 <a href="https://lbs.amap.com" target="_blank" rel="noopener noreferrer">https://lbs.amap.com</a> 注册并登录账号
                      </li>
                      <li>
                        <strong>创建应用</strong>：在"我的应用"中创建新应用，选择"Web端（JS API）"类型
                      </li>
                      <li>
                        <strong>配置白名单</strong>：在应用配置中设置白名单，添加部署的 H5 应用的域名（例如：<code>https://yourdomain.com</code> 或 <code>https://*.yourdomain.com</code>）
                      </li>
                      <li>
                        <strong>获取 Key 和安全密钥</strong>：创建应用后，在应用详情中可以看到 <code>Key</code> 和 <code>安全密钥（securityJsCode）</code>
                      </li>
                    </ol>
                    <p style="margin-top: 12px;"><strong>注意事项：</strong></p>
                    <ul>
                      <li>安全密钥（securityJsCode）必须在 SDK 加载之前配置</li>
                      <li>如果两种方式都未配置，组件会抛出错误提示</li>
                      <li>建议在生产环境中将 key 配置在环境变量或后端配置中，避免直接暴露在前端代码</li>
                    </ul>
                  </template>
                </el-alert>
              </div>
            </el-card>

            <!-- 不同地址格式示例 -->
            <el-card class="demo-card" shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>地址格式配置</span>
                </div>
              </template>
              <div class="demo-section">
                <el-radio-group v-model="addressFormat" class="format-selector">
                  <el-radio-button value="city">仅城市</el-radio-button>
                  <el-radio-button value="city-district">城市+区</el-radio-button>
                  <el-radio-button value="city-district-street">城市+区+街道</el-radio-button>
                  <el-radio-button value="full">完整地址</el-radio-button>
                </el-radio-group>
                <div class="format-demo">
                  <AmapLocation
                    :amap-key="amapConfig.amapKey"
                    :security-js-code="amapConfig.securityJsCode"
                    :address-format="addressFormat"
                    @location-change="handleLocationChange"
                  />
                </div>
              </div>
            </el-card>

            <!-- 手动控制示例 -->
            <el-card class="demo-card" shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>手动控制</span>
                </div>
              </template>
              <div class="demo-section">
                <div class="control-buttons">
                  <el-button type="primary" @click="refreshLocation">
                    <el-icon><Refresh /></el-icon>
                    重新定位
                  </el-button>
                  <el-button type="success" @click="openPicker">
                    <el-icon><Location /></el-icon>
                    打开地图选择器
                  </el-button>
                  <el-button type="info" @click="getSelectedLocation">
                    <el-icon><Document /></el-icon>
                    获取当前选择的位置
                  </el-button>
                  <el-button type="warning" @click="setCustomLocation">
                    <el-icon><MapLocation /></el-icon>
                    设置自定义位置（天安门）
                  </el-button>
                </div>
                <div class="control-demo">
                  <AmapLocation
                    ref="amapLocationRef"
                    :amap-key="amapConfig.amapKey"
                    :security-js-code="amapConfig.securityJsCode"
                    :auto-location="false"
                    address-format="full"
                    @location-change="handleLocationChange"
                  />
                </div>
                <div v-if="selectedLocation" class="location-info">
                  <el-alert
                    :title="`当前选择位置：${selectedLocation.formattedAddress || selectedLocation.address}`"
                    type="success"
                    :closable="false"
                    show-icon
                  />
                </div>
              </div>
            </el-card>

            <!-- 事件监听示例 -->
            <el-card class="demo-card" shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>事件监听</span>
                </div>
              </template>
              <div class="demo-section">
                <AmapLocation
                  :amap-key="amapConfig.amapKey"
                  :security-js-code="amapConfig.securityJsCode"
                  address-format="full"
                  @location-success="handleLocationSuccess"
                  @location-error="handleLocationError"
                  @ip-location-success="handleIPLocationSuccess"
                  @location-change="handleLocationChange"
                  @select="handleLocationSelect"
                />
                <div class="event-log">
                  <div class="event-log-header">
                    <span>事件日志</span>
                    <el-button size="small" text @click="clearEventLog">清空</el-button>
                  </div>
                  <el-scrollbar height="200px">
                    <div class="event-log-content">
                      <div
                        v-for="(log, index) in eventLogs"
                        :key="index"
                        class="event-log-item"
                        :class="log.type"
                      >
                        <span class="log-time">{{ log.time }}</span>
                        <span class="log-event">{{ log.event }}</span>
                        <span class="log-data">{{ log.data }}</span>
                      </div>
                      <div v-if="eventLogs.length === 0" class="event-log-empty">
                        暂无事件日志
                      </div>
                    </div>
                  </el-scrollbar>
                </div>
              </div>
            </el-card>

            <!-- Props 配置示例 -->
            <el-card class="demo-card" shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>Props 配置</span>
                </div>
              </template>
              <div class="demo-section">
                <el-form :model="propsConfig" label-width="140px" class="props-form">
                  <el-form-item label="自动定位">
                    <el-switch v-model="propsConfig.autoLocation" />
                  </el-form-item>
                  <el-form-item label="地图缩放级别">
                    <el-slider v-model="propsConfig.zoom" :min="3" :max="18" :step="1" show-stops />
                    <span class="slider-value">{{ propsConfig.zoom }}</span>
                  </el-form-item>
                  <el-form-item label="允许点击地图">
                    <el-switch v-model="propsConfig.allowMapClick" />
                  </el-form-item>
                  <el-form-item label="输入框占位符">
                    <el-input v-model="propsConfig.placeholder" placeholder="请输入占位符" />
                  </el-form-item>
                  <el-form-item label="地图高度">
                    <el-input v-model="propsConfig.mapHeight" placeholder="例如: 400px" />
                  </el-form-item>
                </el-form>
                <div class="config-demo">
                  <AmapLocation
                    :amap-key="amapConfig.amapKey"
                    :security-js-code="amapConfig.securityJsCode"
                    :auto-location="propsConfig.autoLocation"
                    :zoom="propsConfig.zoom"
                    :allow-map-click="propsConfig.allowMapClick"
                    :placeholder="propsConfig.placeholder"
                    :map-height="propsConfig.mapHeight"
                    address-format="full"
                    @location-change="handleLocationChange"
                  />
                </div>
              </div>
            </el-card>

            <!-- 实际应用场景示例 -->
            <el-card class="demo-card" shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>实际应用场景</span>
                </div>
              </template>
              <div class="demo-section">
                <el-tabs v-model="scenarioTab" type="card">
                  <el-tab-pane label="场景1: 用户主页" name="home">
                    <div class="scenario-demo">
                      <div class="scenario-header">
                        <el-icon><HomeFilled /></el-icon>
                        <span>用户主页定位显示</span>
                      </div>
                      <AmapLocation
                        :amap-key="amapConfig.amapKey"
                        :security-js-code="amapConfig.securityJsCode"
                        address-format="city-district"
                        @location-change="handleLocationChange"
                      />
                      <p class="scenario-desc">显示格式：城市+区（如：北京朝阳区）</p>
                    </div>
                  </el-tab-pane>
                  <el-tab-pane label="场景2: 订单地址" name="order">
                    <div class="scenario-demo">
                      <div class="scenario-header">
                        <el-icon><ShoppingBag /></el-icon>
                        <span>订单配送地址选择</span>
                      </div>
                      <AmapLocation
                        :amap-key="amapConfig.amapKey"
                        :security-js-code="amapConfig.securityJsCode"
                        address-format="full"
                        placeholder="请选择配送地址"
                        @select="handleLocationSelect"
                      />
                      <p class="scenario-desc">显示完整地址，用于订单配送</p>
                    </div>
                  </el-tab-pane>
                  <el-tab-pane label="场景3: 附近搜索" name="nearby">
                    <div class="scenario-demo">
                      <div class="scenario-header">
                        <el-icon><LocationFilled /></el-icon>
                        <span>附近商家搜索</span>
                      </div>
                      <AmapLocation
                        :amap-key="amapConfig.amapKey"
                        :security-js-code="amapConfig.securityJsCode"
                        address-format="city-district-street"
                        @location-change="handleNearbySearch"
                      />
                      <p class="scenario-desc">显示到街道级别，用于附近搜索功能</p>
                      <div v-if="nearbyLocation" class="nearby-info">
                        <el-alert
                          :title="`当前位置：${nearbyLocation.formattedAddress}`"
                          type="info"
                          :closable="false"
                          show-icon
                        >
                          <template #default>
                            <p>坐标：{{ nearbyLocation.lng }}, {{ nearbyLocation.lat }}</p>
                            <p>可以基于此位置搜索附近的商家、服务等</p>
                          </template>
                        </el-alert>
                      </div>
                    </div>
                  </el-tab-pane>
                </el-tabs>
              </div>
            </el-card>

            <!-- 代码示例 -->
            <el-card class="demo-card" shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>代码示例</span>
                </div>
              </template>
              <div class="demo-section">
                <el-tabs v-model="codeTab" type="card">
                  <el-tab-pane label="基础使用" name="basic">
                    <el-scrollbar height="300px">
                      <pre class="code-block"><code class="language-vue">// 基础使用
&lt;template&gt;
  &lt;AmapLocation
    address-format="full"
    @location-change="handleLocationChange"
  /&gt;
&lt;/template&gt;

&lt;script setup lang="ts"&gt;
import AmapLocation from '@/components/amap-location/index.vue'
import type { LocationResult } from '@/components/amap-location/types'

function handleLocationChange(location: LocationResult) {
  console.log('位置变更:', location)
}
&lt;/script&gt;</code></pre>
                    </el-scrollbar>
                  </el-tab-pane>
                  <el-tab-pane label="手动控制" name="control">
                    <el-scrollbar height="300px">
                      <pre class="code-block"><code class="language-vue">// 手动控制定位
&lt;template&gt;
  &lt;AmapLocation
    ref="amapLocationRef"
    :auto-location="false"
    @location-change="handleLocationChange"
  /&gt;
  &lt;el-button @click="refreshLocation"&gt;重新定位&lt;/el-button&gt;
&lt;/template&gt;

&lt;script setup lang="ts"&gt;
import { ref } from 'vue'
import AmapLocation from '@/components/amap-location/index.vue'

const amapLocationRef = ref(null)

async function refreshLocation() {
  if (amapLocationRef.value) {
    const location = await amapLocationRef.value.getCurrentLocation()
    console.log('定位结果:', location)
  }
}
&lt;/script&gt;</code></pre>
                    </el-scrollbar>
                  </el-tab-pane>
                  <el-tab-pane label="地址格式" name="format">
                    <el-scrollbar height="300px">
                      <pre class="code-block"><code class="language-vue">// 不同地址格式
&lt;template&gt;
  &lt;AmapLocation
    address-format="city"
    @location-change="handleLocationChange"
  /&gt;
&lt;/template&gt;

// 可选格式：
// - 'city': 仅城市（如：北京）
// - 'city-district': 城市+区（如：北京朝阳区）
// - 'city-district-street': 城市+区+街道（如：北京朝阳区建国路）
// - 'full': 完整地址（如：北京市朝阳区建国路88号）</code></pre>
                    </el-scrollbar>
                  </el-tab-pane>
                </el-tabs>
              </div>
            </el-card>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="使用文档" name="docs">
        <div class="docs-container">
          <div class="markdown-body" v-html="markdownContent"></div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AmapLocation from '@/components/amap-location/index.vue'
import { marked } from 'marked'
import type { LocationResult } from '@/components/amap-location/types'
import { Refresh, Location, Document, MapLocation, HomeFilled, ShoppingBag, LocationFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { BASE_PATH } from '../config'
import '../styles/markdown.css'

const activeTab = ref('demo')
const markdownContent = ref('')
const amapLocationRef = ref<InstanceType<typeof AmapLocation> | null>(null)
const basicLocationRef = ref<InstanceType<typeof AmapLocation> | null>(null)
const addressFormat = ref<'city' | 'city-district' | 'city-district-street' | 'full'>('full')
const currentLocation = ref<LocationResult | null>(null)
const selectedLocation = ref<LocationResult | null>(null)
const nearbyLocation = ref<LocationResult | null>(null)
const scenarioTab = ref('home')
const codeTab = ref('basic')
const locationError = ref<string | null>(null)

// 基础示例的状态（完全按照组件文档的方式）
const basicLocation = ref<LocationResult | null>(null)
const basicLocationError = ref<string | null>(null)
const basicAddressFormat = ref<'city' | 'city-district' | 'city-district-street' | 'full'>('full')

// 高德地图配置（从 public/config.js 读取，用于演示）
const amapConfig = ref({
  amapKey: '4208423a84f20ae537f752cbbf2b033f',
  securityJsCode: 'f07bc6085a1032e760c3a8901a7a91cd',
})

// Props 配置
const propsConfig = ref({
  autoLocation: true,
  zoom: 13,
  allowMapClick: true,
  placeholder: '可以输入中文地址进行搜索',
  mapHeight: 'calc(70vh - 100px)',
})

interface EventLog {
  time: string
  event: string
  data: string
  type: 'success' | 'error' | 'info' | 'warning'
}

const eventLogs = ref<EventLog[]>([])

// 浏览器检测
const showBrowserWarning = ref(false)
const browserName = ref('')

// 检测浏览器类型
function detectBrowser() {
  const userAgent = navigator.userAgent.toLowerCase()
  const isPC = !/mobile|android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent)
  
  if (!isPC) {
    // 移动端不需要提示
    return
  }
  
  // 检测浏览器类型
  if (userAgent.includes('edg')) {
    // Edge 浏览器
    browserName.value = 'Edge'
    showBrowserWarning.value = false
  } else if (userAgent.includes('chrome') && !userAgent.includes('edg')) {
    // Chrome 浏览器
    browserName.value = 'Chrome'
    showBrowserWarning.value = true
  } else if (userAgent.includes('firefox')) {
    // Firefox 浏览器
    browserName.value = 'Firefox'
    showBrowserWarning.value = true
  } else if (userAgent.includes('safari') && !userAgent.includes('chrome')) {
    // Safari 浏览器
    browserName.value = 'Safari'
    showBrowserWarning.value = true
  } else {
    // 其他浏览器
    browserName.value = '其他'
    showBrowserWarning.value = true
  }
}

// 添加事件日志
function addEventLog(event: string, data: any, type: EventLog['type'] = 'info') {
  eventLogs.value.unshift({
    time: new Date().toLocaleTimeString(),
    event,
    data: typeof data === 'object' ? JSON.stringify(data, null, 2) : String(data),
    type,
  })
  // 限制日志数量
  if (eventLogs.value.length > 50) {
    eventLogs.value = eventLogs.value.slice(0, 50)
  }
}

// 清空事件日志
function clearEventLog() {
  eventLogs.value = []
  ElMessage.success('已清空事件日志')
}

// ==================== 基础示例的事件处理（完全按照组件文档的方式）====================
// 处理位置变更（包括自动定位和手动选择）
function handleBasicLocationChange(locationResult: LocationResult) {
  // 保存地理位置信息到本地存储（完全按照组件文档的方式）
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
  basicLocation.value = locationResult
  basicLocationError.value = null
  addEventLog('location-change', locationResult, 'info')
  console.warn('[intro] 位置变更，地址:', locationResult.formattedAddress || locationResult.address)
}

// 处理自动定位成功
function handleBasicLocationSuccess(locationResult: LocationResult) {
  handleBasicLocationChange(locationResult)
  addEventLog('location-success', locationResult, 'success')
  console.warn('[intro] 定位成功')
}

// 处理自动定位失败
function handleBasicLocationError(error: Error) {
  basicLocationError.value = error.message
  addEventLog('location-error', { message: error.message }, 'error')
  console.error('[intro] 定位失败:', error)
}

// 处理IP定位成功（备选方案）
function handleBasicIPLocationSuccess(locationResult: LocationResult) {
  handleBasicLocationChange(locationResult)
  addEventLog('ip-location-success', locationResult, 'warning')
  console.warn('[intro] IP定位成功')
}

// 处理地址选择完成
function handleBasicLocationSelect(locationResult: LocationResult) {
  handleBasicLocationChange(locationResult)
  addEventLog('select', locationResult, 'success')
  console.warn('[intro] 地址选择确认完成')
}

// ==================== 其他示例的事件处理 ====================
// 处理位置变更（包括自动定位和手动选择）
function handleLocationChange(locationResult: LocationResult) {
  console.log('[intro] handleLocationChange 被调用:', locationResult)
  
  // 验证数据有效性
  if (!locationResult || (!locationResult.lat && !locationResult.lng)) {
    console.warn('[intro] 位置数据无效:', locationResult)
    return
  }
  
  currentLocation.value = locationResult
  locationError.value = null // 清除错误
  addEventLog('location-change', locationResult, 'info')
  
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
    console.log('[intro] 位置信息已保存到 localStorage:', locationData)
  }
  
  console.warn('[intro] 位置变更，地址:', locationResult.formattedAddress || locationResult.address)
  ElMessage.success(`定位成功: ${locationResult.formattedAddress || locationResult.address}`)
}

// 处理自动定位成功
function handleLocationSuccess(locationResult: LocationResult) {
  handleLocationChange(locationResult)
  addEventLog('location-success', locationResult, 'success')
  ElMessage.success('定位成功')
  console.warn('[intro] 定位成功')
}

// 处理自动定位失败
function handleLocationError(error: Error) {
  locationError.value = error.message
  addEventLog('location-error', { message: error.message }, 'error')
  ElMessage.error(`定位失败: ${error.message}`)
  console.error('[intro] 定位失败:', error)
  
  // 显示错误提示
  if (!currentLocation.value) {
    console.warn('[intro] 定位失败，尝试从 localStorage 读取历史位置')
    const stored = localStorage.getItem('user_location')
    if (stored) {
      try {
        const storedData = JSON.parse(stored)
        currentLocation.value = {
          lng: storedData.longitude,
          lat: storedData.latitude,
          address: storedData.address,
          formattedAddress: storedData.formattedAddress,
          province: storedData.province,
          city: storedData.city,
          district: storedData.district,
        }
        ElMessage.info('已使用历史位置信息')
      } catch (e) {
        console.error('[intro] 读取历史位置失败:', e)
      }
    }
  }
}

// 处理IP定位成功（备选方案）
function handleIPLocationSuccess(locationResult: LocationResult) {
  handleLocationChange(locationResult)
  addEventLog('ip-location-success', locationResult, 'warning')
  ElMessage.warning('使用IP定位')
  console.warn('[intro] IP定位成功')
}

// 处理地址选择完成
function handleLocationSelect(locationResult: LocationResult) {
  handleLocationChange(locationResult)
  addEventLog('select', locationResult, 'success')
  ElMessage.success('地址选择确认')
  console.warn('[intro] 地址选择确认完成')
}

// 重新定位
async function refreshLocation() {
  if (amapLocationRef.value) {
    try {
      const location = await amapLocationRef.value.getCurrentLocation()
      if (location) {
        ElMessage.success('重新定位成功')
        addEventLog('手动定位', location, 'success')
      }
    } catch (error: any) {
      ElMessage.error(`重新定位失败: ${error?.message || '未知错误'}`)
      addEventLog('手动定位失败', { message: error?.message }, 'error')
    }
  }
}

// 打开地图选择器
function openPicker() {
  if (amapLocationRef.value) {
    amapLocationRef.value.openPicker()
    ElMessage.info('已打开地图选择器')
  }
}

// 获取当前选择的位置
function getSelectedLocation() {
  if (amapLocationRef.value) {
    const location = amapLocationRef.value.getSelectedLocation()
    if (location) {
      selectedLocation.value = location
      ElMessage.success('已获取当前选择的位置')
      addEventLog('getSelectedLocation', location, 'info')
    } else {
      ElMessage.warning('暂无选择的位置')
    }
  }
}

// 设置自定义位置（天安门）
async function setCustomLocation() {
  if (amapLocationRef.value) {
    // 天安门的坐标
    const tiananmenLng = 116.397428
    const tiananmenLat = 39.90923
    try {
      await amapLocationRef.value.setLocation(tiananmenLng, tiananmenLat)
      ElMessage.success('已设置位置为天安门')
      addEventLog('setLocation', { lng: tiananmenLng, lat: tiananmenLat }, 'info')
    } catch (error: any) {
      ElMessage.error(`设置位置失败: ${error?.message || '未知错误'}`)
    }
  }
}

// 处理附近搜索场景
function handleNearbySearch(location: LocationResult) {
  nearbyLocation.value = location
  addEventLog('附近搜索位置', location, 'info')
}

onMounted(async () => {
  // 检测浏览器类型
  detectBrowser()
  
  // 尝试从 localStorage 读取历史位置（用于基础示例）
  const stored = localStorage.getItem('user_location')
  if (stored) {
    try {
      const storedData = JSON.parse(stored)
      basicLocation.value = {
        lng: storedData.longitude,
        lat: storedData.latitude,
        address: storedData.address,
        formattedAddress: storedData.formattedAddress,
        province: storedData.province,
        city: storedData.city,
        district: storedData.district,
      }
      console.log('[intro] 已加载历史位置到基础示例:', basicLocation.value)
    } catch (e) {
      console.error('[intro] 读取历史位置失败:', e)
    }
  }
  
  // 加载文档内容（默认从 public/ 目录读取）
  try {
    // 优先从 public 目录（根目录）读取
    const paths = [
      `${BASE_PATH}README.md`, // public/README.md
      '/README.md', // 绝对路径
      `${BASE_PATH}public/README.md`, // 备用路径
      // 备用路径：从组件目录读取
      `${BASE_PATH}src/components/amap-location/README.md`,
      '/src/components/amap-location/README.md',
      './src/components/amap-location/README.md',
    ]
    
    let loaded = false
    for (const path of paths) {
      try {
        const response = await fetch(path)
        if (response.ok) {
          const text = await response.text()
          // marked 函数可能返回 Promise，需要处理
          const result = await marked(text)
          markdownContent.value = typeof result === 'string' ? result : String(result)
          loaded = true
          break
        }
      } catch (err) {
        // 继续尝试下一个路径
        continue
      }
    }
    
    if (!loaded) {
      markdownContent.value = '<p>文档加载失败，请检查 README.md 文件路径</p>'
    }
  } catch (error) {
    console.error('加载文档失败:', error)
    markdownContent.value = '<p>文档加载失败，请检查 README.md 文件路径</p>'
  }
})
</script>

<style scoped>
.intro-container {
  padding: 5px;
  height: 100%;
}

.demo-container {
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
  height: 100%;
  overflow-y: auto;
}

.demo-header {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #e4e7ed;
}

.demo-title {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.demo-description {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.demo-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.demo-card {
  margin-bottom: 0;
}

.card-header {
  font-weight: 600;
  font-size: 16px;
  color: #303133;
}

.demo-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.location-status {
  margin-top: 16px;
}

.location-info {
  margin-top: 16px;
  padding: 16px;
  background-color: #f8f9fa;
  border-radius: 4px;
}

.location-info-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 2px solid #e4e7ed;
}

.location-icon {
  font-size: 20px;
  color: #409eff;
}

.location-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.address-text {
  color: #409eff;
  font-weight: 500;
  word-break: break-all;
}

.debug-info {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e4e7ed;
}

.debug-json {
  background-color: #282c34;
  color: #abb2bf;
  padding: 12px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1.6;
  overflow-x: auto;
  max-height: 300px;
  overflow-y: auto;
}

.format-selector {
  margin-bottom: 16px;
}

.format-demo {
  padding: 16px;
  background-color: #fff;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.control-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.control-demo {
  padding: 16px;
  background-color: #fff;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.event-log {
  margin-top: 16px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.event-log-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background-color: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
  font-weight: 600;
  font-size: 14px;
  color: #303133;
}

.event-log-content {
  padding: 12px;
  background-color: #fff;
}

.event-log-item {
  display: flex;
  gap: 12px;
  padding: 8px 12px;
  margin-bottom: 8px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1.6;
  border-left: 3px solid;
}

.event-log-item.success {
  background-color: #f0f9ff;
  border-left-color: #67c23a;
}

.event-log-item.error {
  background-color: #fef0f0;
  border-left-color: #f56c6c;
}

.event-log-item.info {
  background-color: #f4f4f5;
  border-left-color: #909399;
}

.event-log-item.warning {
  background-color: #fdf6ec;
  border-left-color: #e6a23c;
}

.log-time {
  color: #909399;
  min-width: 80px;
  font-family: monospace;
}

.log-event {
  color: #606266;
  min-width: 150px;
  font-weight: 500;
}

.log-data {
  color: #303133;
  flex: 1;
  word-break: break-all;
  font-family: monospace;
  font-size: 11px;
}

.event-log-empty {
  text-align: center;
  padding: 40px;
  color: #909399;
  font-size: 14px;
}

.docs-container {
  padding: 40px;
  background-color: #fff;
  border-radius: 8px;
  max-width: 1200px;
  margin: 0 auto;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

:deep(.el-tabs__content) {
  height: calc(100vh - 120px);
  overflow-y: auto;
}

:deep(.markdown-body) {
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  line-height: 1.8;
  color: #2c3e50;
  font-size: 16px;
}

:deep(.markdown-body h1) {
  font-size: 2.5em;
  margin: 1.5em 0 1em;
  padding: 0.5em 0;
  border-bottom: 3px solid #42b983;
  color: #1a1a1a;
  font-weight: 600;
  letter-spacing: -0.5px;
}

:deep(.markdown-body h2) {
  font-size: 1.8em;
  margin: 1.5em 0 1em;
  padding: 0.4em 0;
  border-bottom: 2px solid #eaecef;
  color: #1a1a1a;
  font-weight: 600;
}

:deep(.markdown-body p) {
  margin: 1em 0;
  line-height: 1.8;
  color: #2c3e50;
}

:deep(.markdown-body code) {
  padding: 0.2em 0.4em;
  margin: 0;
  font-size: 0.9em;
  background-color: rgba(66, 185, 131, 0.1);
  border-radius: 4px;
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
  color: #476582;
}

:deep(.markdown-body pre) {
  padding: 16px;
  overflow: auto;
  font-size: 0.9em;
  line-height: 1.6;
  background-color: #f8f9fa;
  border-radius: 6px;
  margin: 1em 0;
  border: 1px solid #eaecef;
}

:deep(.markdown-body pre code) {
  padding: 0;
  margin: 0;
  background-color: transparent;
  border: 0;
  color: #24292e;
}

/* Props 配置表单样式 */
.props-form {
  margin-bottom: 16px;
  padding: 16px;
  background-color: #f8f9fa;
  border-radius: 4px;
}

.slider-value {
  margin-left: 12px;
  color: #606266;
  font-weight: 500;
}

.demo-location-wrapper {
  padding: 16px;
  background-color: #fff;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
  margin-bottom: 16px;
}

.config-demo {
  padding: 16px;
  background-color: #fff;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

/* 场景示例样式 */
.scenario-demo {
  padding: 16px;
}

.scenario-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.scenario-desc {
  margin-top: 12px;
  font-size: 14px;
  color: #909399;
  line-height: 1.6;
}

.nearby-info {
  margin-top: 16px;
}

.nearby-info :deep(.el-alert) {
  margin-top: 12px;
}

.nearby-info :deep(.el-alert__content) {
  line-height: 1.8;
}

.nearby-info :deep(.el-alert__content p) {
  margin: 4px 0;
  font-size: 13px;
}

/* 代码示例样式 */
.code-block {
  margin: 0;
  padding: 16px;
  background-color: #282c34;
  border-radius: 4px;
  overflow-x: auto;
}

.code-block code {
  color: #abb2bf;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.6;
}

/* 配置说明样式 */
.config-tabs {
  margin-top: 16px;
}

.config-tabs :deep(.el-tabs__content) {
  padding: 16px;
}

.config-tabs h4 {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.config-tabs p {
  margin: 8px 0;
  line-height: 1.6;
  color: #606266;
}

.config-tabs ul,
.config-tabs ol {
  margin: 8px 0;
  padding-left: 24px;
  line-height: 1.8;
}

.config-tabs li {
  margin: 4px 0;
  color: #606266;
}

.config-tabs code {
  background-color: #f5f7fa;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
  color: #e6a23c;
}
</style>

