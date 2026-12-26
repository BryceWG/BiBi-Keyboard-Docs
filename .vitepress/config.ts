import { execSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type HeadConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

// The docs are served under the main site at https://bibi.brycewg.com/docs/.
// The homepage's Vercel project proxies /docs/* to this project, which builds
// into .vitepress/dist/docs so the files sit at /docs/ here as well.
const SITE = 'https://bibi.brycewg.com'
const BASE = '/docs/'
const DOCS_URL = SITE + BASE
const OG_IMAGE = SITE + '/images/og-cover.jpg'

// "Last updated" comes from git history. Vercel clones shallowly; if the build
// could not fetch full history, every page would show the same date, so the
// feature is switched off rather than show wrong dates.
const fullHistory = (() => {
  try {
    return execSync('git rev-parse --is-shallow-repository').toString().trim() === 'false'
  } catch {
    return false
  }
})()

// 'features/vad.md' -> 'features/vad', 'en/index.md' -> 'en/'
const pagePath = (relativePath: string) =>
  relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')

// Source files of a page in both languages (Chinese at the root, English under en/).
function pair(relativePath: string) {
  const zh = relativePath.replace(/^en\//, '')
  return { zh, en: 'en/' + zh }
}

// First paragraph after the H1, used when a page has no description in its
// frontmatter (the writing guide asks for a 1-2 sentence intro there).
function firstParagraph(src: string) {
  const body = src.replace(/^---\n[\s\S]*?\n---\n/, '')
  const m = body.match(/^# .*\n+((?:(?![#:|`<!>-]).+\n?)+)/m)
  if (!m) return undefined
  return m[1]
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*`]/g, '')
    .replace(/\s*\n\s*/g, ' ')
    .replace(/[：:]$/, '')
    .trim()
}

export default withMermaid(defineConfig({
  base: BASE,
  outDir: './.vitepress/dist/docs',
  cleanUrls: true,
  lastUpdated: fullHistory,

  sitemap: {
    hostname: DOCS_URL,
    transformItems: (items) =>
      items.map((item) => {
        const en = item.links?.find((l: { lang: string }) => l.lang === 'en-US')
        return en ? { ...item, links: [...item.links, { lang: 'x-default', url: en.url }] } : item
      })
  },

  transformPageData(pageData, { siteConfig }) {
    if (pageData.frontmatter.description) return
    const file = join(siteConfig.srcDir, pageData.relativePath)
    const desc = existsSync(file) ? firstParagraph(readFileSync(file, 'utf8')) : undefined
    if (desc) {
      pageData.description = desc
      pageData.frontmatter.description = desc
    }
  },

  transformHead({ pageData, siteData, siteConfig }) {
    const rel = pageData.relativePath
    if (!rel || pageData.isNotFound) return []
    const en = rel.startsWith('en/')
    const url = DOCS_URL + pagePath(rel)
    const head: HeadConfig[] = [['link', { rel: 'canonical', href: url }]]

    const { zh: zhFile, en: enFile } = pair(rel)
    if (existsSync(join(siteConfig.srcDir, zhFile)) && existsSync(join(siteConfig.srcDir, enFile))) {
      head.push(
        ['link', { rel: 'alternate', hreflang: 'zh-CN', href: DOCS_URL + pagePath(zhFile) }],
        ['link', { rel: 'alternate', hreflang: 'en-US', href: DOCS_URL + pagePath(enFile) }],
        ['link', { rel: 'alternate', hreflang: 'x-default', href: DOCS_URL + pagePath(enFile) }]
      )
    }

    const locale = siteData.locales[en ? 'en' : 'root']
    const siteName = en ? 'BiBi Keyboard' : '说点啥输入法'
    const title = pageData.frontmatter.layout === 'home'
      ? pageData.title
      : `${pageData.title} | ${siteName}`
    const description = pageData.description || locale?.description || siteData.description
    head.push(
      ['meta', { property: 'og:type', content: pageData.frontmatter.layout === 'home' ? 'website' : 'article' }],
      ['meta', { property: 'og:site_name', content: siteName }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { property: 'og:image', content: OG_IMAGE }],
      ['meta', { property: 'og:image:width', content: '1200' }],
      ['meta', { property: 'og:image:height', content: '630' }],
      ['meta', { property: 'og:locale', content: en ? 'en_US' : 'zh_CN' }],
      ['meta', { property: 'og:locale:alternate', content: en ? 'zh_CN' : 'en_US' }],
      ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
      ['meta', { name: 'twitter:image', content: OG_IMAGE }]
    )
    return head
  },

  vite: {
    server: {
      host: '127.0.0.1',
      port: 4000
    },
    // Pre-bundle mermaid so Vite does not serve its CJS deps (dayjs) raw in
    // dev, which otherwise throws and leaves every page as a white screen.
    optimizeDeps: {
      include: [
        'mermaid',
        'dayjs',
        'debug',
        '@braintree/sanitize-url',
        'cytoscape',
        'cytoscape-cose-bilkent'
      ]
    }
  },

  // Icons come from the main site (these paths are not prefixed with /docs/).
  head: [
    ['link', { rel: 'icon', href: '/favicon.ico', sizes: '32x32' }],
    ['link', { rel: 'icon', href: '/images/favicon.svg', type: 'image/svg+xml' }],
    ['link', { rel: 'apple-touch-icon', href: '/images/logo.svg' }]
  ],

  themeConfig: {
    logo: '/icon_new.svg',

    socialLinks: [
      { icon: 'github', link: 'https://github.com/BryceWG/BiBi-Keyboard' }
    ],

    search: {
      provider: 'local'
    }
  },

  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      title: '说点啥输入法',
      description: '说点啥输入法（BiBi Keyboard）使用文档：安装与首次设置、语音识别服务配置、AI 润色、悬浮球和常见问题',
      themeConfig: {
        siteTitle: '说点啥',
        nav: [
          { text: '首页', link: '/' },
          { text: '文档', link: '/getting-started/installation' },
          { text: 'Pro 版', link: '/pro/features' },
          { text: '插件市场', link: 'https://bibi.brycewg.com/plugins/', target: '_self' },
          { text: '更新日志', link: 'https://bibi.brycewg.com/changelog.html', target: '_self' },
          { text: '官方网站', link: 'https://bibi.brycewg.com/', target: '_self' }
        ],

        sidebar: [
          {
            text: '快速入门',
            collapsed: false,
            items: [
              { text: '安装指南', link: '/getting-started/installation' },
              { text: '首次设置', link: '/getting-started/first-setup' },
              { text: '语音识别供应商配置', link: '/getting-started/asr-providers' },
              { text: '隐私声明', link: '/getting-started/privacy-policy' }
            ]
          },
          {
            text: '功能详解',
            collapsed: false,
            items: [
              { text: '语音输入基础', link: '/features/voice-input' },
              { text: '插件与插件市场', link: '/features/plugins' },
              { text: '键盘布局与按钮', link: '/features/keyboard-layout' },
              { text: '悬浮球功能', link: '/features/floating-ball' },
              { text: 'AI 后处理', link: '/features/ai-postprocess' },
              { text: '翻译', link: '/features/translation' },
              { text: '录音模式', link: '/features/recording-modes' },
              { text: '录音判停', link: '/features/vad' },
              { text: '手势操作', link: '/features/gestures' },
              { text: '语音预设', link: '/features/speech-presets' }
            ]
          },
          {
            text: '高级功能',
            collapsed: false,
            items: [
              { text: '外部调用与联动', link: '/advanced/aidl-integration' },
              { text: '远程语音服务与 API', link: '/advanced/remote-asr-server' },
              { text: 'IME Bridge 模块', link: '/advanced/ime-bridge' },
              { text: '剪贴板同步', link: '/advanced/clipboard-sync' },
              { text: '识别历史与诊断', link: '/advanced/diagnostics' },
              { text: '配置备份', link: '/advanced/backup-restore' },
              { text: '编写语音识别插件', link: '/advanced/plugin-development' }
            ]
          },
          {
            text: 'Pro 版',
            collapsed: false,
            items: [
              { text: 'Pro 功能介绍', link: '/pro/features' },
              { text: '购买方式', link: '/pro/activation' },
              { text: '版本对比', link: '/pro/comparison' }
            ]
          },
          {
            text: '故障排除',
            collapsed: false,
            items: [
              { text: '常见问题', link: '/troubleshooting/faq' }
            ]
          }
        ],

        footer: {
          message: 'Released under the Apache 2.0 License.',
          copyright: 'Copyright © 2024-present Bryce'
        },

        outline: {
          level: [2, 3],
          label: '页面导航'
        },

        docFooter: {
          prev: '上一页',
          next: '下一页'
        },

        lastUpdated: {
          text: '最后更新于'
        },

        editLink: {
          pattern: 'https://github.com/BryceWG/BiBi-Keyboard-Docs/edit/master/:path',
          text: '在 GitHub 上编辑此页'
        }
      }
    },

    en: {
      label: 'English',
      lang: 'en-US',
      title: 'BiBi Keyboard',
      description: 'BiBi Keyboard documentation: installation, setting up speech recognition providers, AI post-processing, the floating ball and troubleshooting',
      themeConfig: {
        siteTitle: 'BiBi Keyboard',
        nav: [
          { text: 'Home', link: '/en/' },
          { text: 'Docs', link: '/en/getting-started/installation' },
          { text: 'Pro', link: '/en/pro/features' },
          { text: 'Plugins', link: 'https://bibi.brycewg.com/en/plugins/', target: '_self' },
          { text: 'Changelog', link: 'https://bibi.brycewg.com/en/changelog.html', target: '_self' },
          { text: 'Official Website', link: 'https://bibi.brycewg.com/en/', target: '_self' }
        ],

        sidebar: [
          {
            text: 'Getting Started',
            collapsed: false,
            items: [
              { text: 'Installation', link: '/en/getting-started/installation' },
              { text: 'First Setup', link: '/en/getting-started/first-setup' },
              { text: 'ASR Providers', link: '/en/getting-started/asr-providers' },
              { text: 'Privacy Policy', link: '/en/getting-started/privacy-policy' }
            ]
          },
          {
            text: 'Features',
            collapsed: false,
            items: [
              { text: 'Voice Input Basics', link: '/en/features/voice-input' },
              { text: 'Plugins & Plugin Market', link: '/en/features/plugins' },
              { text: 'Keyboard Layout & Buttons', link: '/en/features/keyboard-layout' },
              { text: 'Floating Ball', link: '/en/features/floating-ball' },
              { text: 'AI Post-processing', link: '/en/features/ai-postprocess' },
              { text: 'Translation', link: '/en/features/translation' },
              { text: 'Recording Modes', link: '/en/features/recording-modes' },
              { text: 'Auto-stop on Silence', link: '/en/features/vad' },
              { text: 'Gestures', link: '/en/features/gestures' },
              { text: 'Speech Presets', link: '/en/features/speech-presets' }
            ]
          },
          {
            text: 'Advanced',
            collapsed: false,
            items: [
              { text: 'External Integrations', link: '/en/advanced/aidl-integration' },
              { text: 'Remote Speech Service & API', link: '/en/advanced/remote-asr-server' },
              { text: 'IME Bridge Module', link: '/en/advanced/ime-bridge' },
              { text: 'Clipboard Sync', link: '/en/advanced/clipboard-sync' },
              { text: 'History & Diagnostics', link: '/en/advanced/diagnostics' },
              { text: 'Backup and Sync', link: '/en/advanced/backup-restore' },
              { text: 'Plugin Development', link: '/en/advanced/plugin-development' }
            ]
          },
          {
            text: 'Pro',
            collapsed: false,
            items: [
              { text: 'Pro Features', link: '/en/pro/features' },
              { text: 'Activation', link: '/en/pro/activation' },
              { text: 'Comparison', link: '/en/pro/comparison' }
            ]
          },
          {
            text: 'Troubleshooting',
            collapsed: false,
            items: [
              { text: 'FAQ', link: '/en/troubleshooting/faq' }
            ]
          }
        ],

        footer: {
          message: 'Released under the Apache 2.0 License.',
          copyright: 'Copyright © 2024-present Bryce'
        },

        outline: {
          level: [2, 3],
          label: 'On this page'
        },

        docFooter: {
          prev: 'Previous',
          next: 'Next'
        },

        lastUpdated: {
          text: 'Last updated'
        },

        editLink: {
          pattern: 'https://github.com/BryceWG/BiBi-Keyboard-Docs/edit/master/:path',
          text: 'Edit this page on GitHub'
        }
      }
    }
  }
}))
