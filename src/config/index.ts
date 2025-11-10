// 全局配置
export const CONFIG = {
  BASE_PATH: '/amap-location/',
  API_BASE_URL: process.env.NODE_ENV === 'production' ? 'https://your-api-domain.com' : 'http://localhost:3000'
}

// 导出基础路径
export const BASE_PATH = CONFIG.BASE_PATH
