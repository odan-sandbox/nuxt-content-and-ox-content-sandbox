import { defineTransformer } from '@nuxt/content'

export default defineTransformer({
  name: 'custom-markdown',
  extensions: ['.md'],
  parse(file) {
    return {
      id: file.id,
      title: 'Custom Markdown Parser PoC',
      description: 'This document was returned by a custom .md parser without parsing the source file.',
      body: {
        type: 'root',
        children: [
          {
            type: 'element',
            tag: 'h1',
            props: {
              id: 'custom-markdown-parser-poc',
            },
            children: [
              {
                type: 'text',
                value: 'Custom Markdown Parser PoC',
              },
            ],
          },
          {
            type: 'element',
            tag: 'p',
            children: [
              {
                type: 'text',
                value: `Source file ${file.id} was ignored and this fixed payload was returned.`,
              },
            ],
          },
        ],
        toc: {
          title: '',
          searchDepth: 2,
          depth: 2,
          links: [
            {
              id: 'custom-markdown-parser-poc',
              depth: 1,
              text: 'Custom Markdown Parser PoC',
            },
          ],
        },
      },
    }
  },
})
