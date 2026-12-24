import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
export default defineConfig({ base: './', server: { port: 5178, strictPort: true, watch: { ignored: ['**/data/cache/**', '**/tools/**', '**/cad/**'] } }, build: { target: 'es2022', assetsInlineLimit: 1e8 }, plugins: [viteSingleFile()] });
