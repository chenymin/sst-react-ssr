import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig(({ command, ssrBuild }) => {
  if (ssrBuild) {
    // 服务端构建配置
    return {
      plugins: [react()],
      build: {
        ssr: true,
        outDir: 'dist/server',
        rollupOptions: {
          input: 'src/entry-server.tsx',
          output: {
            format: 'es'
          }
        }
      },
      ssr: {
        noExternal: ['react', 'react-dom']
      }
    };
  } else {
    // 客户端构建配置
    return {
      plugins: [react()],
      build: {
        outDir: 'dist/client',
        rollupOptions: {
          input: resolve(__dirname, 'index.html')
        },
        manifest: true, // 生成manifest.json文件
        assetsDir: 'assets'
      },
      publicDir: 'public' // 确保public目录被正确处理
    };
  }
});