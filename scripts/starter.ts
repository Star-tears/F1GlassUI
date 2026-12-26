import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { strToU8, zipSync, type Zippable } from 'fflate'
import { archive, version } from '../web/catalog'
import {
  agentExample,
  firstComponent,
  headlessExample,
  paletteExample,
  decisionExample,
} from '../web/recipes'

const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'))
function deps(...names: string[]) {
  return Object.fromEntries(names.map((name) => [name, lock.packages['node_modules/' + name].version]))
}
export function starters(folder: string) {
  for (const lang of ['zh', 'en'] as const) {
    const name = 'f1glass-starter-' + lang
    const files: Zippable = {}
    function add(path: string, content: string | object) {
      files[name + '/' + path] = strToU8(
        (typeof content === 'string' ? content : JSON.stringify(content, null, 2)) + '\n',
      )
    }
    add('package.json', {
      name,
      version,
      private: true,
      type: 'module',
      scripts: { dev: 'vite', build: 'tsc --noEmit && vite build' },
      dependencies: { ...deps('react', 'react-dom'), 'f1glass-ui': 'file:./' + archive },
      devDependencies: deps(
        'vite',
        '@vitejs/plugin-react',
        '@types/react',
        '@types/react-dom',
        'typescript',
      ),
    })
    add(
      'vite.config.ts',
      `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({ plugins: [react()] })`,
    )
    add('tsconfig.json', {
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'Bundler',
        jsx: 'react-jsx',
        strict: true,
        skipLibCheck: true,
        noEmit: true,
      },
      include: ['src', 'examples'],
    })
    add(
      'index.html',
      '<!doctype html>\n<html lang="' +
        (lang === 'zh' ? 'zh-CN' : 'en') +
        '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>F1GlassUI</title></head>\n<body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>',
    )
    add(
      'src/main.tsx',
      `import { createRoot } from 'react-dom/client'
import 'f1glass-ui/fonts.css'
import App from './App'
import './style.css'

createRoot(document.getElementById('root')!).render(<App />)`,
    )
    add('src/vite-env.d.ts', '/// <reference types="vite/client" />')
    add('src/App.tsx', firstComponent(lang))
    add(
      'src/style.css',
      `body { margin:0; display:grid; min-height:100dvh; place-items:center;
  background: linear-gradient(140deg, #070c2159, #18243847), #101218 url('/images/caustic.webp') center / cover no-repeat;
}
#root { width:min(420px,90vw); }`,
    )
    add('examples/Headless.tsx', headlessExample(lang))
    add('examples/session.css', readFileSync('web/session.css', 'utf8').trimEnd())
    add('examples/Palette.tsx', paletteExample(lang))
    add('examples/palette.css', readFileSync('web/palette.css', 'utf8').trimEnd())
    add('examples/AgentChat.tsx', agentExample(lang))
    add('examples/Review.tsx', decisionExample(lang))
    add('.gitignore', 'node_modules/\ndist/')
    add(
      'README.md',
      lang === 'zh'
        ? '# F1GlassUI 示例\n\n使用 Node.js 24，在本目录运行 `npm install` 和 `npm run dev`。修改 `src/App.tsx` 开始试用。\n\n组件安装包在当前目录内。`examples/Headless.tsx` 演示无样式入口。运行 `npx f1glass-ui add dialog` 可将组件源码复制到 `src/components/ui`。运行 `npx --no-install f1glass-skills add all` 可选装两份项目技能。`examples/AgentChat.tsx` 需要你的服务端提供 `/api/chat` 纯文本流。'
        : '# F1GlassUI starter\n\nUse Node.js 24. Run `npm install` and `npm run dev` in this directory. Edit `src/App.tsx`.\n\nThis project includes the library archive. See `examples/Headless.tsx` for the primitive API. Run `npx f1glass-ui add dialog` to copy editable source to `src/components/ui`. Run `npx --no-install f1glass-skills add all` for both optional skills. The optional `examples/AgentChat.tsx` needs a plain-text `/api/chat` endpoint.',
    )
    files[name + '/' + archive] = readFileSync(join(folder, archive))
    files[name + '/public/images/caustic.webp'] = readFileSync('web/public/images/caustic.webp')
    for (const scene of ['mist', 'ember', 'ocean']) {
      const path = 'public/images/' + scene + '.svg'
      files[name + '/' + path] = readFileSync('web/' + path)
    }
    writeFileSync(join(folder, name + '.zip'), zipSync(files))
  }
}
