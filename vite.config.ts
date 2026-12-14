import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths, so the build also works from a sub-folder such as GitHub Pages.
  base: './',
  plugins: [react()],
});
