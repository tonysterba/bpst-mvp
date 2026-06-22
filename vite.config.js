import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// DŮLEŽITÉ: Pokud nasazuješ na GitHub Pages, uprav 'base' tak, aby odpovídala názvu repozitáře.
// Příklad: github.com/tonysterba/bpst-mvp → base: '/bpst-mvp/'
// Pro vlastní doménu nebo lokální dev: base: '/'
export default defineConfig({
  plugins: [react()],
  base: '/bpst-mvp/',
});
