/// <reference types="vite/client" />

// 扩展 Window 接口
declare global {
  interface Window {
    AMap?: any
    config?: {
      mapConfig?: {
        amapKey?: string
        securityJsCode?: string
      }
    }
  }
}

export {}
