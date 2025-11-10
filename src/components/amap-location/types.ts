// 位置信息结果
export interface LocationResult {
  lng: number // 经度
  lat: number // 纬度
  address: string // 完整地址
  formattedAddress?: string // 格式化地址
  province?: string // 省份
  city?: string // 城市
  district?: string // 区县
  provinceCode?: string // 省份编码
  cityCode?: string // 城市编码
  districtCode?: string // 区县编码
  street?: string // 街道
  town?: string // 乡镇
}

// 地址选择结果
export interface AddressResult extends LocationResult {
  // 可能包含更多地址详细信息
}

// 地址组件（高德地图返回的地址组件）
export interface AddressComponent {
  province: string
  provinceCode?: string
  city: string
  cityCode?: string
  district: string
  districtCode?: string
  street?: string
  town?: string
  [key: string]: any
}

// 地址显示格式
export type AddressFormat = 'city' | 'city-district' | 'city-district-street' | 'full'

// Props 接口
export interface AmapLocationProps {
  // 功能模式配置
  /** 是否显示地图+地址输入框（地图和输入框必须一起显示/隐藏） */
  showMapAndInput?: boolean
  /** 是否自动获取当前位置（组件挂载时） */
  autoLocation?: boolean

  // 地址输入框配置（仅在 showMapAndInput=true 时生效）
  /** 输入框初始值 */
  modelValue?: string
  /** 输入框占位符 */
  placeholder?: string
  /** 输入框ID（用于 Autocomplete 绑定） */
  inputId?: string
  /** 输入框容器类名 */
  inputContainerClass?: string

  // 地图配置（仅在 showMapAndInput=true 时生效）
  /** 地图容器ID */
  mapId?: string
  /** 地图容器高度 */
  mapHeight?: string
  /** 地图缩放级别 */
  zoom?: number
  /** 是否允许点击地图选择位置 */
  allowMapClick?: boolean
  /** 初始坐标（用于地图初始中心点） */
  initialLocation?: {
    lng: number
    lat: number
  }

  // 地址格式化配置
  /** 地址显示格式 */
  addressFormat?: AddressFormat

  // 高德地图配置
  /** 高德地图 API Key（优先使用，如果未提供则从 window.config.mapConfig.amapKey 读取） */
  amapKey?: string
  /** 高德地图安全密钥（优先使用，如果未提供则从 window.config.mapConfig.securityJsCode 读取） */
  securityJsCode?: string

  // 样式配置
  /** 自定义容器类名 */
  containerClass?: string
  /** 是否隐藏组件（只执行定位逻辑，不显示UI） */
  hidden?: boolean
}

// Emits 接口
export interface AmapLocationEmits {
  /** 地址文本变更时触发（v-model） */
  (e: 'update:modelValue', address: string): void
  /** 位置信息变更时触发 */
  (e: 'locationChange', location: LocationResult): void
  /** 自动定位成功 */
  (e: 'locationSuccess', location: LocationResult): void
  /** 自动定位失败 */
  (e: 'locationError', error: Error): void
  /** 地址选择完成（从下拉列表选择或地图点击） */
  (e: 'select', result: AddressResult): void
  /** IP定位成功（作为精确定位的备选方案） */
  (e: 'ipLocationSuccess', location: LocationResult): void
}
