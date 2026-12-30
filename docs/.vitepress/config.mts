import { defineConfig, type HeadConfig } from 'vitepress'

// https://vitepress.dev/reference/site-config
const repo = 'https://github.com/xyTom/snippai'
const releases = `${repo}/releases/latest`
const site = 'https://snip.js.org'

export default defineConfig({
  title: 'Snippai',
  description: 'A screenshot tool with answers built in',
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['link', { rel: 'icon', type: 'image/png', href: '/logo.png' }],
    ['link', { rel: 'apple-touch-icon', href: '/logo.png' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Snippai' }],
    ['meta', { property: 'og:image', content: `${site}/og.jpg` }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }]
  ],
  transformHead: ({ assets, title, description }) => {
    const font = assets.find((file) => /\/geist\.[\w-]+\.woff2$/.test(file))
    return [
      ...(font ? [['link', { rel: 'preload', href: font, as: 'font', type: 'font/woff2', crossorigin: '' }] as HeadConfig] : []),
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }]
    ]
  },

  themeConfig: {
    logo: { light: '/logo-light.svg', dark: '/logo-dark.svg', alt: '' },
    socialLinks: [{ icon: 'github', link: repo }],
    search: {
      provider: 'local',
      options: {
        locales: {
          zh: {
            translations: {
              button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
              modal: {
                noResultsText: '没有找到相关结果',
                resetButtonTitle: '清空搜索条件',
                footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' }
              }
            }
          }
        }
      }
    }
  },

  locales: {
    root: {
      label: 'English',
      lang: 'en-US',
      themeConfig: {
        nav: [
          { text: 'Guide', link: '/guide/getting-started' },
          { text: 'FAQ', link: '/guide/faq' },
          { text: 'Download', link: releases }
        ],
        sidebar: {
          '/guide/': [
            {
              text: 'Get Started',
              items: [
                { text: 'Getting Started', link: '/guide/getting-started' },
                { text: 'Installation', link: '/guide/installation' },
                { text: 'Connect a Model', link: '/guide/ai-providers' }
              ]
            },
            {
              text: 'Features',
              items: [
                { text: 'Taking Screenshots', link: '/guide/capture' },
                { text: 'Apps', link: '/guide/recognition-modes' },
                { text: 'Make Your Own App', link: '/guide/make-apps' },
                { text: 'Settings', link: '/guide/settings' },
                { text: 'Account & Sign-in', link: '/guide/account' }
              ]
            },
            {
              text: 'For Developers',
              items: [
                { text: 'Develop an App', link: '/guide/develop-apps' },
                { text: 'Manifest', link: '/guide/app-manifest' },
                { text: 'window.snippai', link: '/guide/app-api' }
              ]
            },
            {
              text: 'Help',
              items: [{ text: 'FAQ & Troubleshooting', link: '/guide/faq' }]
            }
          ]
        }
      }
    },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/zh/',
      themeConfig: {
        nav: [
          { text: '使用指南', link: '/zh/guide/getting-started' },
          { text: '常见问题', link: '/zh/guide/faq' },
          { text: '下载', link: releases }
        ],
        sidebar: {
          '/zh/guide/': [
            {
              text: '快速上手',
              items: [
                { text: '快速开始', link: '/zh/guide/getting-started' },
                { text: '安装', link: '/zh/guide/installation' },
                { text: '连接模型', link: '/zh/guide/ai-providers' }
              ]
            },
            {
              text: '功能',
              items: [
                { text: '截图', link: '/zh/guide/capture' },
                { text: '应用', link: '/zh/guide/recognition-modes' },
                { text: '新建自己的应用', link: '/zh/guide/make-apps' },
                { text: '设置', link: '/zh/guide/settings' },
                { text: '账户与登录', link: '/zh/guide/account' }
              ]
            },
            {
              text: '开发者',
              items: [
                { text: '开发应用', link: '/zh/guide/develop-apps' },
                { text: '清单', link: '/zh/guide/app-manifest' },
                { text: 'window.snippai', link: '/zh/guide/app-api' }
              ]
            },
            {
              text: '帮助',
              items: [{ text: '常见问题与故障排查', link: '/zh/guide/faq' }]
            }
          ]
        },
        docFooter: { prev: '上一页', next: '下一页' },
        outline: { label: '本页目录' },
        returnToTopLabel: '返回顶部',
        sidebarMenuLabel: '菜单',
        darkModeSwitchLabel: '外观',
        lightModeSwitchTitle: '切换到浅色模式',
        darkModeSwitchTitle: '切换到深色模式',
        langMenuLabel: '切换语言'
      }
    }
  }
})
