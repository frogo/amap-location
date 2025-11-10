<script setup lang="ts">
/// <reference types="vite/client" />
import { ref, computed, nextTick, watch, onMounted, onUnmounted } from 'vue'
import AMapLoader from '@amap/amap-jsapi-loader'
import type {
  AddressComponent,
  AddressFormat,
  AddressResult,
  AmapLocationEmits,
  AmapLocationProps,
  LocationResult,
} from './types'

// ==================== Props 和 Emits ====================
const props = withDefaults(defineProps<AmapLocationProps>(), {
  autoLocation: true,
  placeholder: '可以输入中文地址进行搜索',
  inputId: 'amap-location-input',
  mapId: 'amap-location-map',
  mapHeight: 'calc(70vh - 100px)',
  zoom: 13,
  allowMapClick: true,
  addressFormat: 'full',
})

const emit = defineEmits<AmapLocationEmits>()

// ==================== 内部状态 ====================
const inputValue = ref('')
const loading = ref(false)
const currentLocation = ref<LocationResult | null>(null)
const pendingLocation = ref<LocationResult | null>(null) // 待确认的位置
const showPicker = ref(false) // 控制弹窗显示

// 显示的地址文本
const displayAddress = computed(() => {
  if (currentLocation.value) {
    return currentLocation.value.formattedAddress || currentLocation.value.address || '当前位置'
  }
  return loading.value ? '定位中...' : '点击选择位置'
})

// AMap 相关实例
let amapInstance: any = null
let mapInstance: any = null
let autocompleteInstance: any = null
let geocoderInstance: any = null
let placeSearchInstance: any = null
let geolocationInstance: any = null

// ==================== AMap SDK 初始化（单例模式） ====================
async function initAmapSDK(): Promise<any> {
  // 如果已经初始化，直接返回
  if (amapInstance) {
    console.warn('[AmapLocation] 使用已缓存的 AMap 实例')
    window.AMap = amapInstance
    return amapInstance
  }

  // 如果 window.AMap 已存在，直接使用
  if (window.AMap) {
    console.warn('[AmapLocation] 使用已存在的 window.AMap')
    amapInstance = window.AMap
    return amapInstance
  }

  // 获取配置：优先级 props > window.config.mapConfig
  const securityJsCode = props.securityJsCode || window.config?.mapConfig?.securityJsCode
  if (securityJsCode) {
    ;(window as any)._AMapSecurityConfig = {
      securityJsCode,
    }
    console.warn('[AmapLocation] 已配置高德地图安全密钥')
  }

  const amapKey = props.amapKey || window.config?.mapConfig?.amapKey
  if (!amapKey) {
    const errorMsg = '高德地图 API Key 未配置，请通过 amapKey prop 或 window.config.mapConfig.amapKey 提供'
    console.error(`[AmapLocation] ❌ ${errorMsg}`)
    throw new Error(errorMsg)
  }

  try {
    console.warn('[AmapLocation] 开始加载高德地图 SDK')
    amapInstance = await AMapLoader.load({
      key: amapKey,
      version: '1.4.15',
      plugins: [
        'AMap.Geolocation',
        'AMap.Geocoder',
        'AMap.Autocomplete',
        'AMap.PlaceSearch',
        'AMap.CitySearch',
      ],
    })
    window.AMap = amapInstance
    console.warn('[AmapLocation] ✅ 高德地图 SDK 加载成功')
    return amapInstance
  }
  catch (error) {
    console.error('[AmapLocation] ❌ 高德地图 SDK 加载失败:', error)
    throw error
  }
}

// ==================== 地址格式化 ====================
function formatAddress(
  component: AddressComponent | null,
  formattedAddress: string,
  format: AddressFormat = props.addressFormat,
): string {
  if (!component) {
    // 如果没有详细组件，尝试从完整地址中提取
    if (formattedAddress) {
      // 提取城市+区
      const cityDistrictMatch = formattedAddress.match(/.*?省([^省]+?市)([^市]+?[区县])/)
      if (cityDistrictMatch) {
        const city = cityDistrictMatch[1].replace('市', '')
        const district = cityDistrictMatch[2].replace('区', '').replace('县', '')
        if (format === 'city')
          return city
        if (format === 'city-district')
          return `${city}${district}`
      }
      // 只提取城市
      const cityMatch = formattedAddress.match(/.*?省([^省]+?市)/)
      if (cityMatch)
        return cityMatch[1].replace('市', '')
    }
    return '当前位置'
  }

  const city = component.city?.replace('市', '').replace('省', '') || ''
  const district = component.district?.replace('区', '').replace('县', '') || ''
  const street = component.street || ''
  const province = component.province?.replace('省', '') || ''

  // 根据配置的格式返回对应级别的地址
  switch (format) {
    case 'city':
      return city || district || province || '当前位置'
    case 'city-district':
      if (city && district)
        return `${city}${district}`
      if (city)
        return city
      if (district)
        return district
      return province || '当前位置'
    case 'city-district-street':
      if (city && district && street)
        return `${city}${district}${street}`
      if (city && district)
        return `${city}${district}`
      if (city)
        return city
      return district || province || '当前位置'
    case 'full':
      return formattedAddress || '当前位置'
    default:
      return `${city}${district}` || city || district || '当前位置'
  }
}

// ==================== 逆地理编码 ====================
async function reverseGeocode(lat: number, lng: number): Promise<LocationResult> {
  return new Promise<LocationResult>((resolve, reject) => {
    const AMap = window.AMap
    if (!AMap || !AMap.Geocoder) {
      reject(new Error('Geocoder 插件不可用'))
      return
    }

    if (!geocoderInstance) {
      geocoderInstance = new AMap.Geocoder()
    }

    const lnglat = new AMap.LngLat(lng, lat)
    geocoderInstance.getAddress(lnglat, (status: string, result: any) => {
      if (status === 'complete' && result.regeocode) {
        const regeocode = result.regeocode
        const component = regeocode.addressComponent
        const formattedAddress = regeocode.formattedAddress

        const address = formatAddress(component, formattedAddress)

        if (address === '当前位置') {
          reject(new Error('逆地理编码未获取到有效地址'))
        }
        else {
          const locationResult: LocationResult = {
            lng,
            lat,
            address: formattedAddress || address,
            formattedAddress: address,
            province: component.province,
            city: component.city,
            district: component.district,
            provinceCode: component.provinceCode || component.provincecode,
            cityCode: component.cityCode || component.citycode,
            districtCode: component.districtCode || component.districtcode,
            street: component.street,
            town: component.township,
          }
          resolve(locationResult)
        }
      }
      else {
        reject(new Error(`逆地理编码失败: ${status}`))
      }
    })
  })
}

// ==================== 获取当前位置（精确定位） ====================
async function getCurrentLocation(): Promise<LocationResult> {
  return new Promise<LocationResult>((resolve, reject) => {
    const AMap = window.AMap
    if (!AMap || !AMap.Geolocation) {
      reject(new Error('Geolocation 插件不可用'))
      return
    }

    if (!geolocationInstance) {
      geolocationInstance = new AMap.Geolocation({
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 300000,
        convert: true,
        showButton: false,
        showMarker: false,
        showCircle: false,
        panToLocation: false,
        zoomToAccuracy: false,
      })
    }

    geolocationInstance.getCurrentPosition((status: string, result: any) => {
      if (status === 'complete') {
        // 处理 position 坐标，支持多种格式
        let lat: number
        let lng: number

        if (Array.isArray(result.position)) {
          lng = result.position[0]
          lat = result.position[1]
        }
        else if (result.position && typeof result.position.getLat === 'function') {
          lat = result.position.getLat()
          lng = result.position.getLng()
        }
        else if (result.position && result.position.lat && result.position.lng) {
          lat = result.position.lat
          lng = result.position.lng
        }
        else {
          reject(new Error('无法解析坐标格式'))
          return
        }

        // 优先使用 addressComponent（更准确）
        let address = '当前位置'
        if (result.addressComponent) {
          address = formatAddress(result.addressComponent, result.formattedAddress || '')
        }
        else if (result.formattedAddress) {
          address = formatAddress(null, result.formattedAddress)
        }

        // 如果没有获取到地址，使用逆地理编码
        if (address === '当前位置') {
          reverseGeocode(lat, lng)
            .then((locationResult) => {
              resolve(locationResult)
            })
            .catch(() => {
              // 至少返回坐标信息
              resolve({
                lng,
                lat,
                address: '当前位置',
                formattedAddress: '当前位置',
              })
            })
        }
        else {
          const locationResult: LocationResult = {
            lng,
            lat,
            address: result.formattedAddress || address,
            formattedAddress: address,
            province: result.addressComponent?.province,
            city: result.addressComponent?.city,
            district: result.addressComponent?.district,
            provinceCode: result.addressComponent?.provinceCode || result.addressComponent?.provincecode,
            cityCode: result.addressComponent?.cityCode || result.addressComponent?.citycode,
            districtCode: result.addressComponent?.districtCode || result.addressComponent?.districtcode,
            street: result.addressComponent?.street,
            town: result.addressComponent?.township,
          }
          resolve(locationResult)
        }
      }
      else {
        reject(new Error(`定位失败: ${status}`))
      }
    })
  })
}

// ==================== IP定位（备选方案） ====================
async function getIPLocation(): Promise<LocationResult> {
  return new Promise<LocationResult>((resolve, reject) => {
    const AMap = window.AMap
    if (!AMap) {
      reject(new Error('AMap 不可用'))
      return
    }

    AMap.plugin('AMap.CitySearch', () => {
      const citySearch = new AMap.CitySearch()
      citySearch.getLocalCity((status: string, result: any) => {
        if (status === 'complete' && result.info === 'OK') {
          const city = result.city
          const bounds = result.bounds

          let lng = 0
          let lat = 0

          if (bounds && bounds.length >= 2) {
            const center = bounds.getCenter
              ? bounds.getCenter()
              : {
                  lng: (bounds.southwest.lng + bounds.northeast.lng) / 2,
                  lat: (bounds.southwest.lat + bounds.northeast.lat) / 2,
                }
            lng = center.lng
            lat = center.lat
          }

          const finalAddress = city.replace('市', '')
          const locationResult: LocationResult = {
            lng,
            lat,
            address: finalAddress,
            formattedAddress: finalAddress,
            city: finalAddress,
          }

          resolve(locationResult)
        }
        else {
          reject(new Error(`IP定位失败: ${status}`))
        }
      })
    })
  })
}

// ==================== 自动定位流程 ====================
async function performAutoLocation() {
  if (!props.autoLocation)
    return

  loading.value = true

  try {
    // 先尝试精确定位
    const location = await getCurrentLocation()
    currentLocation.value = location
    emit('locationSuccess', location)
    emit('locationChange', location)
    emit('update:modelValue', location.formattedAddress || location.address)
  }
  catch {
    console.warn('[AmapLocation] 精确定位失败，尝试IP定位')
    try {
      // 精确定位失败，尝试IP定位
      const ipLocation = await getIPLocation()
      currentLocation.value = ipLocation
      emit('ipLocationSuccess', ipLocation)
      emit('locationChange', ipLocation)
      emit('update:modelValue', ipLocation.formattedAddress || ipLocation.address)
    }
    catch (ipError: any) {
      console.error('[AmapLocation] IP定位也失败:', ipError)
      emit('locationError', ipError instanceof Error ? ipError : new Error(ipError?.message || '定位失败'))
    }
  }
  finally {
    loading.value = false
  }
}

// ==================== 地图相关功能 ====================
// 初始化地图
async function initMap() {
  await nextTick()

  const mapContainer = document.getElementById(props.mapId)
  if (!mapContainer) {
    console.error(`[AmapLocation] 地图容器 ${props.mapId} 不存在`)
    return
  }

  const AMap = window.AMap

  // 创建地图实例
  mapInstance = new AMap.Map(props.mapId, {
    viewMode: '2D',
    zoom: props.zoom,
    resizeEnable: true,
  })

  // 如果有当前坐标，设置地图中心点
  if (currentLocation.value && currentLocation.value.lng && currentLocation.value.lat) {
    mapInstance.setCenter([currentLocation.value.lng, currentLocation.value.lat])
    setMapMarker(currentLocation.value.lng, currentLocation.value.lat)
  }

  // 如果允许点击地图选择位置
  if (props.allowMapClick) {
    mapInstance.on('click', async (e: any) => {
      const lng = e.lnglat.getLng()
      const lat = e.lnglat.getLat()

      try {
        const locationResult = await reverseGeocode(lat, lng)

        // 更新输入框
        inputValue.value = locationResult.formattedAddress || locationResult.address

        // 更新地图标记
        setMapMarker(lng, lat)

        // 保存为待确认的位置
        pendingLocation.value = locationResult
      }
      catch {
        // 逆地理编码失败，静默处理
      }
    })
  }

  // 创建 PlaceSearch 实例（用于地址联想选择后的搜索）
  placeSearchInstance = new AMap.PlaceSearch({
    map: mapInstance,
  })
}

// 设置地图标记
function setMapMarker(lng: number, lat: number) {
  if (!mapInstance)
    return

  // 清除之前的标记
  mapInstance.clearMap()

  // 创建新标记
  const marker = new window.AMap.Marker({
    map: mapInstance,
    position: [lng, lat],
  })

  mapInstance.add(marker)
  mapInstance.setFitView()
}

// ==================== 地址输入框相关功能 ====================
// 初始化地址联想
async function initAutocomplete() {
  await nextTick()

  const inputElement = document.getElementById(props.inputId) as HTMLInputElement
  if (!inputElement) {
    console.error(`[AmapLocation] 输入框 ${props.inputId} 不存在`)
    return
  }

  const AMap = window.AMap
  if (!AMap || !AMap.Autocomplete) {
    console.error('[AmapLocation] Autocomplete 插件不可用')
    return
  }

  // 如果已有实例，先销毁
  if (autocompleteInstance && typeof autocompleteInstance.destroy === 'function') {
    autocompleteInstance.destroy()
  }

  // 创建 Autocomplete 实例
  autocompleteInstance = new AMap.Autocomplete({
    input: props.inputId,
    city: '',
  })

  // 绑定 select 事件
  autocompleteInstance.on('select', async (e: any) => {
    const poi = e.poi

    if (!placeSearchInstance) {
      placeSearchInstance = new AMap.PlaceSearch({
        map: mapInstance,
      })
    }

    // 搜索选中的地点
    placeSearchInstance.setCity(poi.adcode)
    placeSearchInstance.search(poi.name, (_status: string, res: any) => {
      if (res.poiList && res.poiList.pois && res.poiList.pois.length > 0) {
        const point = res.poiList.pois[0]
        const lng = point.location.getLng()
        const lat = point.location.getLat()

        // 更新输入框
        const fullAddress = `${point.pname || ''}${point.cityname || ''}${point.adname || ''}${point.address || ''}${point.name || ''}`
        inputValue.value = fullAddress

        // 更新地图标记
        setMapMarker(lng, lat)

        // 逆地理编码获取详细信息
        reverseGeocode(lat, lng)
          .then((locationResult) => {
            // 保存为待确认的位置
            pendingLocation.value = locationResult
          })
          .catch((error) => {
            console.error('[AmapLocation] 地址选择后逆地理编码失败:', error)
            // 即使逆地理编码失败，也保存为待确认位置
            const addressResult: AddressResult = {
              lng,
              lat,
              address: fullAddress,
              formattedAddress: fullAddress,
            }
            pendingLocation.value = addressResult
          })
      }
    })
  })
}

// 清空输入框
function clearInput() {
  inputValue.value = ''
  pendingLocation.value = null
}

// 打开弹窗
async function openPicker() {
  // 如果 SDK 还未初始化，先尝试初始化
  if (!amapInstance && !window.AMap) {
    try {
      await initializeComponent()
    } catch (error) {
      console.error('[AmapLocation] 打开地图选择器时初始化失败:', error)
      // 即使初始化失败，也允许打开弹窗，用户可以稍后重试
    }
  }
  
  showPicker.value = true
  // 弹窗打开后初始化地图和输入框
  nextTick(() => {
    if (showPicker.value) {
      initMap()
      initAutocomplete()
    }
  })
}

// 关闭弹窗
function closePicker() {
  showPicker.value = false
  // 恢复输入框为当前地址
  if (currentLocation.value) {
    inputValue.value = currentLocation.value.formattedAddress || currentLocation.value.address || ''
  }
  pendingLocation.value = null
}

// 确认选择位置
function confirmLocation() {
  if (!pendingLocation.value) {
    // 如果没有待确认位置，使用当前输入框的内容
    if (inputValue.value && currentLocation.value) {
      // 保持当前地址不变
      closePicker()
      return
    }
    closePicker()
    return
  }

  // 保存到当前位置
  currentLocation.value = pendingLocation.value

  // 触发事件
  emit('update:modelValue', pendingLocation.value.formattedAddress || pendingLocation.value.address)
  emit('select', pendingLocation.value)
  emit('locationChange', pendingLocation.value)

  // 关闭弹窗
  closePicker()
}

// 取消选择位置
function cancelLocation() {
  closePicker()
}

// 重新定位（在弹窗中）
async function refreshLocationInPicker() {
  loading.value = true

  try {
    // 重新获取当前位置
    const location = await getCurrentLocation()

    // 更新当前地址
    currentLocation.value = location

    // 更新输入框
    inputValue.value = location.formattedAddress || location.address

    // 更新地图中心点和标记
    if (mapInstance) {
      mapInstance.setCenter([location.lng, location.lat])
      setMapMarker(location.lng, location.lat)
    }

    // 保存为待确认的位置
    pendingLocation.value = location

    // 触发事件
    emit('locationChange', location)
  }
  catch (error) {
    console.error('[AmapLocation] 重新定位失败:', error)
  }
  finally {
    loading.value = false
  }
}

// ==================== 初始化函数 ====================
let isInitialized = false
async function initializeComponent() {
  if (isInitialized) return
  
  try {
    // 检查配置是否就绪（props 或 window.config）
    const hasConfig = props.amapKey || window.config?.mapConfig?.amapKey
    
    if (!hasConfig) {
      console.warn('[AmapLocation] ⚠️ 配置未就绪，等待配置...')
      return
    }
    
    isInitialized = true
    
    // 初始化 SDK
    await initAmapSDK()

    // 如果需要自动定位
    if (props.autoLocation) {
      await performAutoLocation()
    }
  }
  catch (error) {
    console.error('[AmapLocation] 组件初始化失败:', error)
    loading.value = false
    isInitialized = false
    emit('locationError', error instanceof Error ? error : new Error(String(error)))
  }
}

// ==================== 生命周期 ====================
onMounted(async () => {
  // 使用 nextTick 确保响应式数据已经更新
  await nextTick()
  await initializeComponent()
})

// 监听 props 变化，如果配置后来才传入，则重新初始化
watch(() => [props.amapKey, props.securityJsCode], async () => {
  if (!isInitialized && (props.amapKey || window.config?.mapConfig?.amapKey)) {
    await initializeComponent()
  }
}, { immediate: false })

onUnmounted(() => {
  // 清理资源
  if (autocompleteInstance && typeof autocompleteInstance.destroy === 'function') {
    autocompleteInstance.destroy()
  }
  if (mapInstance && typeof mapInstance.destroy === 'function') {
    mapInstance.destroy()
  }
})

// ==================== 监听弹窗显示，初始化地图 ====================
watch(showPicker, (newVal) => {
  if (newVal) {
    nextTick(() => {
      initMap()
      initAutocomplete()
    })
  }
})

// ==================== 暴露方法 ====================
defineExpose({
  /** 手动触发定位 */
  getCurrentLocation: async () => {
    await performAutoLocation()
    return currentLocation.value
  },
  /** 设置地图中心点和标记 */
  setLocation: (lng: number, lat: number) => {
    if (mapInstance) {
      mapInstance.setCenter([lng, lat])
      setMapMarker(lng, lat)
    }
  },
  /** 获取当前选择的位置 */
  getSelectedLocation: () => currentLocation.value,
  /** 打开弹窗 */
  openPicker: () => {
    openPicker()
  },
  /** 关闭弹窗 */
  closePicker: () => {
    closePicker()
  },
})
</script>

<template>
  <div class="amap-location-container">
    <!-- 默认显示的地址文本（可点击） -->
    <div class="amap-location-display" @click="openPicker">
      <van-loading v-if="loading" size="14" class="location-loading" />
      <van-icon
        v-else
        :name="currentLocation ? 'location-o' : 'warning-o'"
        class="location-icon"
        :class="{ error: !currentLocation }"
      />
      <span class="location-text" :class="{ error: !currentLocation }">{{ displayAddress }}</span>
    </div>

    <!-- 弹窗：地图选择器 -->
    <van-popup
      v-model:show="showPicker"
      position="bottom"
      :style="{ height: '70vh' }"
      @close="cancelLocation"
    >
      <div class="location-picker-container">
        <div class="location-picker-header">
          <span class="location-picker-title">选择位置</span>
          <van-icon name="cross" class="location-picker-close" @click="cancelLocation" />
        </div>
        <div class="location-picker-content">
          <!-- 地址输入框 -->
          <div class="amap-location-input-wrapper">
            <input
              :id="inputId"
              v-model="inputValue"
              :placeholder="placeholder"
              class="amap-location-input"
            >
            <i
              v-if="inputValue"
              class="amap-location-clear ri-close-circle-line"
              @click="clearInput"
            />
          </div>

          <!-- 地图容器 -->
          <div
            :id="mapId"
            class="amap-location-map"
            :style="{ height: mapHeight }"
          />

          <!-- 确认/取消按钮 -->
          <div class="amap-location-confirm-buttons">
            <van-button
              class="amap-location-refresh-btn"
              size="small"
              :loading="loading"
              @click="refreshLocationInPicker"
            >
              <van-icon name="replay" class="refresh-icon" />
              重新定位
            </van-button>
            <div class="button-group">
              <van-button
                class="amap-location-cancel-btn"
                size="small"
                @click="cancelLocation"
              >
                取消
              </van-button>
              <van-button
                class="amap-location-confirm-btn"
                type="primary"
                size="small"
                @click="confirmLocation"
              >
                确认
              </van-button>
            </div>
          </div>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<style scoped lang="less">
.amap-location-container {
  width: 100%;
}

// 默认显示的地址文本
.amap-location-display {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
  padding: 4px 0;

  &:hover {
    opacity: 0.8;
  }
}

.location-loading {
  color: #1890ff;
}

.location-icon {
  font-size: 16px;
  color: #1890ff;
  transition: color 0.2s;

  &.error {
    color: #ff4d4f;
  }
}

.location-text {
  color: #333;
  font-weight: 500;
  transition: color 0.2s;
  /*max-width: 150px;*/
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  &.error {
    color: #ff4d4f;
    font-size: 12px;
  }
}

// 弹窗内容
.location-picker-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #fff;
}

.location-picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #ebedf0;
  flex-shrink: 0;
}

.location-picker-title {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
}

.location-picker-close {
  font-size: 20px;
  color: #969799;
  cursor: pointer;
}

.location-picker-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 14px;
}

// 地址输入框
.amap-location-input-wrapper {
  position: relative;
  min-height: 30px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  box-sizing: border-box;
  overflow: hidden;
  margin-bottom: 10px;
  flex-shrink: 0;
}

.amap-location-input {
  display: block;
  position: absolute;
  top: 0;
  left: 0;
  padding: 0 30px 0 10px;
  width: 100%;
  height: 100%;
  line-height: 30px;
  border: none;
  color: #606266;
  font-size: 12px;
  outline: none;
  transition: border-color 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
  background: #ffffff;
}

.amap-location-clear {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 18px;
  color: #999999;
  cursor: pointer;
  z-index: 10;

  &:hover {
    color: #666666;
  }
}

// 地图容器
.amap-location-map {
  width: 100%;
  border-radius: 4px;
  overflow: hidden;
  flex: 1;
  min-height: 0;
}

// 确认取消按钮
.amap-location-confirm-buttons {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
  padding-top: 12px;
  padding-bottom: 12px;
  border-top: 1px solid #ebedf0;
  background-color: #fff;
  flex-shrink: 0;
}

.amap-location-refresh-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.refresh-icon {
  font-size: 14px;
}

.button-group {
  display: flex;
  gap: 12px;
  flex-shrink: 0;
}

.amap-location-cancel-btn,
.amap-location-confirm-btn {
  min-width: 80px;
  flex-shrink: 0;
}
</style>
<style lang="less">
// 地图样式

/* 隐藏高德logo  */
.amap-logo {
  display: none !important;
}
/* 隐藏高德版权  */
.amap-copyright {
  display: none !important;
}
.amap-sug-result {
  z-index: 9999;
}
</style>