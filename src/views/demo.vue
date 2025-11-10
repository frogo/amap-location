<template>
  <div class="demo-container">
    <div class="demo-header">
      <h2 class="demo-title">AmapLocation 组件演示（从 npm 包引入）</h2>
      <p class="demo-description">高德地图地理位置获取和地址选择组件</p>
    </div>

    <div class="demo-content">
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
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
// 从 npm 包引入组件和类型
import { AmapLocation } from '@smart-city-platform/amap-location'
import type { LocationResult } from '@smart-city-platform/amap-location'
// 引入组件样式
import '@smart-city-platform/amap-location/dist/amap-location.css'
import { Refresh, Location, Document, MapLocation, LocationFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const amapLocationRef = ref<InstanceType<typeof AmapLocation> | null>(null)
const basicLocationRef = ref<InstanceType<typeof AmapLocation> | null>(null)
const addressFormat = ref<'city' | 'city-district' | 'city-district-street' | 'full'>('full')
const currentLocation = ref<LocationResult | null>(null)
const selectedLocation = ref<LocationResult | null>(null)

// 基础示例的状态
const basicLocation = ref<LocationResult | null>(null)
const basicLocationError = ref<string | null>(null)
const basicAddressFormat = ref<'city' | 'city-district' | 'city-district-street' | 'full'>('full')

// 高德地图配置
const amapConfig = ref({
  amapKey: '4208423a84f20ae537f752cbbf2b033f',
  securityJsCode: 'f07bc6085a1032e760c3a8901a7a91cd',
})

interface EventLog {
  time: string
  event: string
  data: string
  type: 'success' | 'error' | 'info' | 'warning'
}

const eventLogs = ref<EventLog[]>([])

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

// ==================== 基础示例的事件处理 ====================
// 处理位置变更（包括自动定位和手动选择）
function handleBasicLocationChange(locationResult: LocationResult) {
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
  basicLocation.value = locationResult
  basicLocationError.value = null
  addEventLog('location-change', locationResult, 'info')
  console.log('[demo] 位置变更，地址:', locationResult.formattedAddress || locationResult.address)
}

// 处理自动定位成功
function handleBasicLocationSuccess(locationResult: LocationResult) {
  handleBasicLocationChange(locationResult)
  addEventLog('location-success', locationResult, 'success')
  console.log('[demo] 定位成功')
}

// 处理自动定位失败
function handleBasicLocationError(error: Error) {
  basicLocationError.value = error.message
  addEventLog('location-error', { message: error.message }, 'error')
  console.error('[demo] 定位失败:', error)
}

// 处理IP定位成功（备选方案）
function handleBasicIPLocationSuccess(locationResult: LocationResult) {
  handleBasicLocationChange(locationResult)
  addEventLog('ip-location-success', locationResult, 'warning')
  console.log('[demo] IP定位成功')
}

// 处理地址选择完成
function handleBasicLocationSelect(locationResult: LocationResult) {
  handleBasicLocationChange(locationResult)
  addEventLog('select', locationResult, 'success')
  console.log('[demo] 地址选择确认完成')
}

// ==================== 其他示例的事件处理 ====================
// 处理位置变更（包括自动定位和手动选择）
function handleLocationChange(locationResult: LocationResult) {
  console.log('[demo] handleLocationChange 被调用:', locationResult)
  
  // 验证数据有效性
  if (!locationResult || (!locationResult.lat && !locationResult.lng)) {
    console.warn('[demo] 位置数据无效:', locationResult)
    return
  }
  
  currentLocation.value = locationResult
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
    console.log('[demo] 位置信息已保存到 localStorage:', locationData)
  }
  
  console.log('[demo] 位置变更，地址:', locationResult.formattedAddress || locationResult.address)
  ElMessage.success(`定位成功: ${locationResult.formattedAddress || locationResult.address}`)
}

// 处理自动定位成功
function handleLocationSuccess(locationResult: LocationResult) {
  handleLocationChange(locationResult)
  addEventLog('location-success', locationResult, 'success')
  ElMessage.success('定位成功')
  console.log('[demo] 定位成功')
}

// 处理自动定位失败
function handleLocationError(error: Error) {
  addEventLog('location-error', { message: error.message }, 'error')
  ElMessage.error(`定位失败: ${error.message}`)
  console.error('[demo] 定位失败:', error)
}

// 处理IP定位成功（备选方案）
function handleIPLocationSuccess(locationResult: LocationResult) {
  handleLocationChange(locationResult)
  addEventLog('ip-location-success', locationResult, 'warning')
  ElMessage.warning('使用IP定位')
  console.log('[demo] IP定位成功')
}

// 处理地址选择完成
function handleLocationSelect(locationResult: LocationResult) {
  handleLocationChange(locationResult)
  addEventLog('select', locationResult, 'success')
  ElMessage.success('地址选择确认')
  console.log('[demo] 地址选择确认完成')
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

onMounted(async () => {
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
      console.log('[demo] 已加载历史位置到基础示例:', basicLocation.value)
    } catch (e) {
      console.error('[demo] 读取历史位置失败:', e)
    }
  }
})
</script>

<style scoped>
.demo-container {
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
  min-height: 100vh;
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

.demo-location-wrapper {
  padding: 16px;
  background-color: #fff;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
  margin-bottom: 16px;
}
</style>

