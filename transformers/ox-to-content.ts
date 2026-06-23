export type OxNode = {
  type: string
  children?: OxNode[]
  depth?: number
  value?: string
  lang?: string
  meta?: string | null
  ordered?: boolean
  start?: number | null
  checked?: boolean | null
  url?: string
  title?: string | null
}

export type ContentNode =
  | { type: 'root', children: ContentNode[], toc?: Toc }
  | { type: 'element', tag: string, props?: Record<string, unknown>, children: ContentNode[] }
  | { type: 'text', value: string }

export type TocLink = {
  id: string
  depth: number
  text: string
}

export type Toc = {
  title: string
  searchDepth: number
  depth: number
  links: TocLink[]
}

export function toContentBody(node: OxNode): Extract<ContentNode, { type: 'root' }> {
  const converted = convertNode(node)
  if (converted?.type === 'root') {
    return converted
  }

  return { type: 'root', children: converted ? [converted] : [] }
}

export function collectHeadings(body: Extract<ContentNode, { type: 'root' }>): TocLink[] {
  const links: TocLink[] = []

  walk(body, (node) => {
    if (node.type !== 'element' || !/^h[1-6]$/.test(node.tag)) {
      return
    }

    const depth = Number(node.tag.slice(1))
    const text = flattenContentText(node).trim()
    const id = typeof node.props?.id === 'string' ? node.props.id : slugify(text)

    if (!text || !id) {
      return
    }

    links.push({ id, depth, text })
  })

  return links
}

export function findFirstHeadingText(body: Extract<ContentNode, { type: 'root' }>) {
  for (const child of body.children) {
    if (child.type === 'element' && /^h[1-6]$/.test(child.tag)) {
      return flattenContentText(child).trim() || undefined
    }
  }
}

export function findFirstParagraphText(body: Extract<ContentNode, { type: 'root' }>) {
  for (const child of body.children) {
    if (child.type === 'element' && child.tag === 'p') {
      return flattenContentText(child).trim() || undefined
    }
  }
}

function convertNode(node: OxNode): ContentNode | null {
  switch (node.type) {
    case 'root':
      return {
        type: 'root',
        children: convertChildren(node.children),
      }
    case 'heading': {
      const text = flattenText(node)
      const id = slugify(text)
      return {
        type: 'element',
        tag: `h${Math.min(Math.max(node.depth || 1, 1), 6)}`,
        props: id ? { id } : {},
        children: convertChildren(node.children),
      }
    }
    case 'paragraph':
      return {
        type: 'element',
        tag: 'p',
        props: {},
        children: convertChildren(node.children),
      }
    case 'text':
      return {
        type: 'text',
        value: node.value || '',
      }
    case 'strong':
      return {
        type: 'element',
        tag: 'strong',
        props: {},
        children: convertChildren(node.children),
      }
    case 'emphasis':
      return {
        type: 'element',
        tag: 'em',
        props: {},
        children: convertChildren(node.children),
      }
    case 'inlineCode':
      return {
        type: 'element',
        tag: 'code',
        props: {},
        children: [{ type: 'text', value: node.value || '' }],
      }
    case 'code': {
      const codeProps = node.lang ? { class: `language-${node.lang}` } : {}
      return {
        type: 'element',
        tag: 'pre',
        props: {},
        children: [
          {
            type: 'element',
            tag: 'code',
            props: codeProps,
            children: [{ type: 'text', value: node.value || '' }],
          },
        ],
      }
    }
    case 'blockquote':
      return {
        type: 'element',
        tag: 'blockquote',
        props: {},
        children: convertChildren(node.children),
      }
    case 'list':
      return {
        type: 'element',
        tag: node.ordered ? 'ol' : 'ul',
        props: node.ordered && node.start && node.start !== 1 ? { start: node.start } : {},
        children: convertChildren(node.children),
      }
    case 'listItem':
      return {
        type: 'element',
        tag: 'li',
        props: {},
        children: convertChildren(node.children),
      }
    case 'link': {
      const props: Record<string, unknown> = { href: node.url || '' }
      if (node.title) {
        props.title = node.title
      }
      return {
        type: 'element',
        tag: 'a',
        props,
        children: convertChildren(node.children),
      }
    }
    case 'html':
      return null
    default:
      return null
  }
}

function convertChildren(children?: OxNode[]) {
  return (children || [])
    .map(convertNode)
    .filter((node): node is ContentNode => Boolean(node))
}

function flattenText(node: OxNode): string {
  if (node.type === 'text') {
    return node.value || ''
  }

  if (node.type === 'inlineCode') {
    return node.value || ''
  }

  if ('children' in node) {
    return (node.children || []).map(flattenText).join('')
  }

  return ''
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

function flattenContentText(node: ContentNode): string {
  if (node.type === 'text') {
    return node.value
  }

  return node.children.map(flattenContentText).join('')
}

function walk(node: ContentNode, visit: (node: ContentNode) => void) {
  visit(node)
  if (node.type === 'text') {
    return
  }
  for (const child of node.children) {
    walk(child, visit)
  }
}
