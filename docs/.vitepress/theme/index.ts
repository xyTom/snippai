// https://vitepress.dev/guide/custom-theme
import type { Theme } from 'vitepress'
// Without the bundled Inter: the site sets its own type, see fonts.css.
import DefaultTheme from 'vitepress/theme-without-fonts'
import './fonts.css'
import './style.css'

// The homepage draws itself (landing/Landing.vue, used by index.md with
// `layout: false`), so guide pages never load its code.
export default { extends: DefaultTheme } satisfies Theme
