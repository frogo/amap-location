import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import UnoCSS from 'unocss/vite'
import { BASE_PATH } from './src/config'

export default defineConfig(({ mode }) => {
  const isLib = mode === 'lib'
  
  return {
    base: BASE_PATH,
    plugins: [
      vue(),
      UnoCSS()
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, './src'),
        '~': resolve(__dirname, './src'),
        '@amap-location': resolve(__dirname, '../SocialDigiHelper-h5/src/components/amap-location')
      }
    },
    build: isLib ? {
      lib: {
        entry: resolve(__dirname, 'src/components/index.ts'),
        name: 'MyComponentLibrary',
        fileName: (format) => `my-lib.${format}.js`
      },
      rollupOptions: {
        external: ['vue', 'element-plus', '@element-plus/icons-vue'],
        output: {
          globals: {
            vue: 'Vue',
            'element-plus': 'ElementPlus',
            '@element-plus/icons-vue': 'ElementPlusIconsVue'
          }
        }
      },
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true
        }
      }
    } : {
      // Demo 构建配置
      outDir: 'dist-demo',
      rollupOptions: {
        input: resolve(__dirname, 'index.html')
      },
      // 复制静态资源
      copyPublicDir: true,
      // 确保 README.md 被复制
      assetsInclude: ['**/*.md']
    }
  }
})