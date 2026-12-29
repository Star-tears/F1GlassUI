import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'f1glass-ui/icons'
import { Code } from './docs-ui'
import { useText } from './i18n'
import type { ExampleRecord } from './registry'
import { usePath } from './shell'

type SourceFile = { path: string; content: string }

function SourceFiles({ slug }: { slug: string }) {
  const t = useText()
  const [files, setFiles] = useState<SourceFile[]>()
  const [selected, setSelected] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    fetch('/r/' + slug + '.json', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Missing registry item')
        return response.json()
      })
      .then((item: { files: SourceFile[] }) => setFiles(item.files))
      .catch(() => {
        if (!controller.signal.aborted) setFiles([])
      })
    return () => controller.abort()
  }, [slug])
  if (!files) return <p role="status">{t('加载源码…', 'Loading source…')}</p>
  if (!files.length)
    return (
      <p role="alert">
        {t('无法加载源码。请重新展开或使用 CLI。', 'Source unavailable. Reopen or use the CLI.')}
      </p>
    )
  return (
    <>
      {files.length > 1 && (
        <label className="source-select">
          {t('组件及依赖', 'Component and dependencies')}
          <select value={selected} onChange={(event) => setSelected(Number(event.target.value))}>
            {files.map((file, index) => (
              <option key={file.path} value={index}>
                {file.path}
              </option>
            ))}
          </select>
        </label>
      )}
      <Code file={files[selected].path}>{files[selected].content}</Code>
    </>
  )
}

export function Usage({ entry }: { entry: ExampleRecord }) {
  const [open, setOpen] = useState(false)
  const t = useText()
  const url = usePath()
  const parts =
    entry.parts?.filter((part) => new RegExp('<' + part.name + '\\b').test(entry.code.en)) ?? []
  const names = [entry.key, ...parts.map((part) => part.name)]
  if (entry.key === 'Toast') names.push('useToast')
  const group =
    names.join(', ').length > 50 ? '\n  ' + names.join(',\n  ') + ',\n' : ' ' + names.join(', ') + ' '
  return (
    <>
      <p>
        {t('按', 'Follow the ')}
        <a href={url('/docs/installation/')}>{t('安装指南', 'installation guide')}</a>
        {t(
          '接入组件。玻璃样式只需导入一次，也可以使用',
          '. Import the glass styles once, or start with the ',
        )}
        <a href={url('/docs/installation/#headless')}>{t('无样式模式', 'headless API')}</a>
        {t('。', '.')}
      </p>
      <Code>
        {'import {' + group + "} from 'f1glass-ui/" + entry.slug + "'\nimport 'f1glass-ui/styles.css'"}
      </Code>
      <p>
        {t(
          '需要修改实现时，安装组件包后把可编辑的 TSX 添加到项目。',
          'To edit the implementation, add the TSX files to your project after installing the package. ',
        )}
        <a href={url('/docs/installation/#copy')}>{t('查看目录和导入方式', 'See paths and imports')}</a>
      </p>
      <Code language="bash" copyEvent="install_copy">
        {'npx f1glass-ui add ' + entry.slug}
      </Code>
      <details
        className="type-details source-files"
        onToggle={(event) => setOpen(event.currentTarget.open)}
      >
        <summary>
          {t('查看组件源码', 'Component source')}
          <span>{entry.slug}.tsx</span>
        </summary>
        {open && <SourceFiles slug={entry.slug} />}
      </details>
      <a
        className="inline-doc-link"
        href={'/r/' + entry.slug + '.json'}
        target="_blank"
        rel="noreferrer"
      >
        {t('shadcn 安装文件', 'shadcn registry item')} <ArrowUpRight />
      </a>
    </>
  )
}

export function Parts({ entry }: { entry: ExampleRecord }) {
  const t = useText()
  return (
    <>
      <p>
        {t(
          '按需组合下列子组件。展开名称可查看常用属性，完整类型以安装包中的 TypeScript 声明为准。',
          'Choose the parts you need. Expand a name for common props. The package includes complete TypeScript declarations.',
        )}
      </p>
      <div className="parts-list">
        {entry.parts?.map((part) => (
          <details className="type-details" key={part.name}>
            <summary>
              <code>{part.name}</code>
            </summary>
            <dl>
              {part.props.map((prop) => (
                <div key={prop.name}>
                  <dt>
                    {prop.name}
                    {prop.required && <span className="required">*</span>}
                  </dt>
                  <dd>{prop.type}</dd>
                </div>
              ))}
            </dl>
          </details>
        ))}
      </div>
    </>
  )
}
