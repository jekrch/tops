import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const escapeAttr = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/**
 * Writes the default year's title, description and social preview tags
 * (from src/generated/siteMeta.json, made by `bun run og`) into index.html,
 * since link-preview crawlers don't run the app. In builds it also preloads
 * the main font file, whose name is only known once it's hashed.
 */
function siteMeta(): Plugin {
  let base = '/'
  return {
    name: 'tops-site-meta',
    configResolved(config) {
      base = config.base
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const tags: HtmlTagDescriptor[] = []

        const font = ctx.bundle
          ? Object.keys(ctx.bundle).find((file) =>
              /space-grotesk-latin-wght-normal-[\w-]+\.woff2$/.test(file),
            )
          : undefined
        if (font) {
          tags.push({
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: base + font, crossorigin: '' },
            injectTo: 'head',
          })
        }

        const metaFile = resolve(import.meta.dirname, 'src/generated/siteMeta.json')
        if (!existsSync(metaFile)) return { html, tags }
        const site = JSON.parse(readFileSync(metaFile, 'utf8'))

        const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({
          tag: 'meta',
          // Vite escapes attribute values itself
          attrs,
          injectTo: 'head',
        })
        tags.push(
          meta({ name: 'description', content: site.description }),
          meta({ property: 'og:type', content: 'website' }),
          meta({ property: 'og:site_name', content: site.siteName }),
          meta({ property: 'og:title', content: site.title }),
          meta({ property: 'og:description', content: site.description }),
          meta({ property: 'og:image', content: site.image }),
          meta({ property: 'og:image:width', content: '1200' }),
          meta({ property: 'og:image:height', content: '630' }),
          meta({ property: 'og:image:alt', content: site.imageAlt }),
          meta({ name: 'twitter:card', content: 'summary_large_image' }),
          meta({ name: 'twitter:title', content: site.title }),
          meta({ name: 'twitter:description', content: site.description }),
          meta({ name: 'twitter:image', content: site.image }),
        )
        if (site.url) tags.push(meta({ property: 'og:url', content: site.url }))

        return {
          html: html
            .replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(site.title)}</title>`)
            .replace(/(<meta name="theme-color" content=")[^"]*(")/, `$1${escapeAttr(site.themeColor)}$2`),
          tags,
        }
      },
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    siteMeta(),
  ],
  base: '/'
})
