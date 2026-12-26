'use client'

import { Fragment, useEffect, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X, ZoomIn } from 'lucide-react'
import { BlockMath, InlineMath } from 'react-katex'
import { API_BASE_URL } from '@/shared/utils/api'
import { resolveAssetUrl } from '@/shared/utils/qbank'
import type { ContentBlock, TextMark } from '@/shared/types/qbank'

// All content is rendered as React text nodes. The only generated markup comes
// from KaTeX, which runs with its default `trust: false`.

const mathError = (error: Error) => (
  <code className="rounded bg-red-500/10 px-1 text-red-400" title={error.message}>
    Invalid equation
  </code>
)

type TextBlock = Extract<ContentBlock, { type: 'text' }>
type ImageBlock = Extract<ContentBlock, { type: 'image' }>

/** Applies superscript, subscript, bold and similar ranges to the text. */
const formatted = (text: string, marks: TextMark[]) => {
  const edges = [...new Set([0, text.length, ...marks.flatMap((m) => [m.start, m.end])])].sort((a, b) => a - b)
  return edges.slice(0, -1).map((start, index) => {
    const end = edges[index + 1]
    let node: ReactNode = text.slice(start, end)
    for (const mark of marks) {
      if (mark.start <= start && mark.end >= end) {
        const Tag = mark.type
        node = <Tag>{node}</Tag>
      }
    }
    return <Fragment key={start}>{node}</Fragment>
  })
}

/** Plain text with optional inline equations written as \( ... \). */
const richText = ({ text, marks }: TextBlock) => {
  if (marks?.length) return formatted(text, marks)
  return text.split(/\\\(([\s\S]+?)\\\)/g).map((part, index) =>
    index % 2 ? (
      <InlineMath key={index} math={part} renderError={mathError} />
    ) : (
      <Fragment key={index}>{part}</Fragment>
    )
  )
}

// Word measures indents in twips; 15 twips are one CSS pixel.
const indentStyle = (block: ContentBlock): CSSProperties | undefined => {
  if (!('indent' in block) || !block.indent) return undefined
  const { left, first } = block.indent
  return {
    paddingLeft: left ? `min(${left / 15}px, 30%)` : undefined,
    textIndent: first ? `${first / 15}px` : undefined,
    // With a hanging indent, the tab after a list label ends at the indent.
    tabSize: first < 0 ? `${-first / 15}px` : undefined,
  }
}

/** Alignment from the document. A picture is a block, so it is aligned with flex. */
const alignStyle = (block: ContentBlock): CSSProperties | undefined => {
  const align = 'align' in block ? block.align : undefined
  if (!align) return undefined
  return block.type === 'image'
    ? { display: 'flex', justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start' }
    : { textAlign: align }
}

const layoutStyle = (block: ContentBlock): CSSProperties | undefined => {
  const indent = indentStyle(block)
  const align = alignStyle(block)
  return indent || align ? { ...indent, ...align } : undefined
}

/** A picture with its own zoom control. Clicking the picture itself passes through. */
function ContentImage({ block, inline }: { block: ImageBlock; inline: boolean }) {
  const [zoomed, setZoomed] = useState(false)
  const src = resolveAssetUrl(block.url, API_BASE_URL)
  const alt = block.alt || 'Question illustration'

  useEffect(() => {
    if (!zoomed) return
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setZoomed(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [zoomed])

  if (!src) return <span className="text-sm text-[var(--muted2)]">Image unavailable</span>

  // Neither control may select an option that surrounds the picture.
  const only = (action: () => void) => (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    action()
  }

  return (
    <span className={`relative max-w-full ${inline ? 'inline-block align-bottom' : 'block w-fit'}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="block h-auto max-w-full rounded-lg bg-white"
        style={block.width ? { width: block.width } : undefined}
      />
      <button
        type="button"
        aria-label={`Zoom image: ${alt}`}
        title="Zoom image"
        className="absolute right-1 top-1 rounded-md bg-black/60 p-1.5 text-white hover:bg-black/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--orange)]"
        onClick={only(() => setZoomed(true))}
      >
        <ZoomIn aria-hidden className="h-4 w-4" />
      </button>
      {zoomed
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={alt}
              className="fixed inset-0 z-[1000] flex overflow-auto bg-black/90 p-6"
              onClick={only(() => setZoomed(false))}
            >
              <button type="button" aria-label="Close zoomed image" autoFocus className="fixed right-4 top-4 rounded-full bg-white/15 p-2 text-white" onClick={only(() => setZoomed(false))}>
                <X aria-hidden className="h-5 w-5" />
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={alt} className="m-auto h-auto w-[min(1200px,100%)] rounded-lg bg-white object-contain" />
            </div>,
            document.body
          )
        : null}
    </span>
  )
}

function TextContent({ block }: { block: TextBlock }) {
  // An empty last line takes no height unless something occupies it.
  const spacer = block.text === '' || block.text.endsWith('\n') ? '​' : ''
  return (
    <>
      {richText(block)}
      {spacer}
    </>
  )
}

function Block({ block }: { block: ContentBlock }): ReactNode {
  switch (block.type) {
    case 'text':
      return (
        <div className="whitespace-pre-wrap break-words leading-7 [tab-size:4]" style={layoutStyle(block)}>
          <TextContent block={block} />
        </div>
      )
    case 'image':
      return (
        <div style={layoutStyle(block)}>
          <ContentImage block={block} inline={false} />
        </div>
      )
    case 'equation':
      return (
        <div className="max-w-full overflow-x-auto overflow-y-hidden py-1" style={layoutStyle(block)}>
          <BlockMath math={block.latex} renderError={mathError} />
        </div>
      )
    case 'code':
      return (
        <pre className="max-w-full overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-left text-[13px] leading-6" tabIndex={0}>
          <code className="font-mono">{block.code}</code>
        </pre>
      )
    case 'table': {
      const [first, ...rest] = block.rows
      const body = block.header ? rest : block.rows
      const cell = 'border border-[var(--border)] px-3 py-2 text-left align-top whitespace-pre-wrap'
      return (
        <div className="max-w-full overflow-x-auto">
          <table className="border-collapse text-sm">
            {block.header && first ? (
              <thead>
                <tr className="bg-[var(--surface2)]">
                  {first.map((value, i) => (
                    <th key={i} scope="col" className={`${cell} font-semibold`}>
                      {value}
                    </th>
                  ))}
                </tr>
              </thead>
            ) : null}
            <tbody>
              {body.map((row, r) => (
                <tr key={r}>
                  {row.map((value, c) => (
                    <td key={c} className={cell}>
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    }
    default:
      return null
  }
}

/** Text, pictures and equations that shared one paragraph in the document. */
function Paragraph({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="whitespace-pre-wrap break-words leading-7 [tab-size:4]" style={layoutStyle(blocks[0])}>
      {blocks.map((block, index) =>
        block.type === 'text' ? (
          <span key={block.id || index}>
            <TextContent block={block} />
          </span>
        ) : block.type === 'image' ? (
          <ContentImage key={block.id || index} block={block} inline />
        ) : block.type === 'equation' ? (
          block.display ? (
            <BlockMath key={block.id || index} math={block.latex} renderError={mathError} />
          ) : (
            <InlineMath key={block.id || index} math={block.latex} renderError={mathError} />
          )
        ) : null
      )}
    </div>
  )
}

/** Renders ordered rich content for statements, options and solutions. */
export default function RichQuestionRenderer({ blocks, className = '' }: { blocks: ContentBlock[]; className?: string }) {
  const groups: ContentBlock[][] = []
  for (const block of blocks) {
    const joined = 'joined' in block && block.joined
    if (joined && groups.length) groups[groups.length - 1].push(block)
    else groups.push([block])
  }
  const isText = (group?: ContentBlock[]) => group?.length === 1 && group[0].type === 'text'

  return (
    <div className={`flex min-w-0 flex-col text-[var(--text)] ${className}`}>
      {groups.map((group, index) => (
        // Consecutive paragraphs sit together; the document supplies its own gaps.
        <div key={group[0].id || index} className={index && !(isText(group) && isText(groups[index - 1])) ? 'mt-3' : undefined}>
          {group.length > 1 ? <Paragraph blocks={group} /> : <Block block={group[0]} />}
        </div>
      ))}
    </div>
  )
}
