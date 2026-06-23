import { defineTransformer } from '@nuxt/content'
import { parse } from '@ox-content/napi'
import { collectHeadings, findFirstHeadingText, findFirstParagraphText, toContentBody, type OxNode } from './ox-to-content'

export default defineTransformer({
  name: 'custom-markdown',
  extensions: ['.md'],
  async parse(file) {
    const result = parse(file.body, { gfm: true })
    const ast = JSON.parse(result.ast) as OxNode
    const body = toContentBody(ast)
    const headings = collectHeadings(body)
    const title = findFirstHeadingText(body)
    const description = findFirstParagraphText(body)

    return {
      id: file.id,
      title,
      description,
      body: {
        ...body,
        toc: {
          title: '',
          searchDepth: 2,
          depth: 2,
          links: headings,
        },
      },
    }
  },
})
