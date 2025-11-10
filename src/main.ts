import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import Vant from 'vant'
import 'vant/lib/index.css'
import '@unocss/reset/tailwind-compat.css'
import 'virtual:uno.css'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'

const app = createApp(App)

// 自动注册 components 目录下的所有组件
const components = import.meta.glob('./components/**/index.ts', { eager: true })
Object.entries(components).forEach(([path, module]) => {
  const componentName = path.split('/')[2]
  app.component(componentName, (module as any).default)
})

app.use(ElementPlus, {
  locale: zhCn
})
app.use(Vant)
app.use(router)
app.mount('#app')