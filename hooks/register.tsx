import type { Register } from 'claude-code'

import { fixText } from './bidi'

const KEY = 'isOff'

const STYLE = {
  id: 'hebrew-rtl:style',
  scope: 'session',
  text: [
    '# Mixed Hebrew and English writing',
    'When writing Hebrew that contains English terms:',
    '- Open every line and list item with a Hebrew word, never an English word or a number.',
    '- Keep an English term as one short unit; give the Hebrew first and the English in parentheses, e.g. "שריר הזרוע הדו־ראשי (Biceps brachii)".',
    '- Do not end a sentence with an English word followed by punctuation when a Hebrew word can close it.',
    '- Put long English passages, formulas and code on their own lines or in code blocks.',
    '- When rewriting a messy mixed-language source, keep its meaning and terms but reorder sentences to follow these rules.',
  ].join('\n'),
} as const

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'rtl',
      description: 'Turn automatic Hebrew right-to-left on or off',
    })
    return next(e)
  })

  on('command.run', { command: 'rtl' }, async $ => {
    const off = !((await $.store.get(KEY)) === true)
    await $.store.set(KEY, off)
    return { text: off ? 'כיוון אוטומטי כבוי.' : 'כיוון אוטומטי פועל.' }
  })

  on('prompt.compose', async ($, e, next) => {
    const composed = await next(e)
    if ((await $.store.get(KEY)) === true) return composed
    return { ...composed, sections: [...composed.sections, STYLE] }
  })

  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    if ((await $.store.get(KEY)) === true) return next(e)
    return next({ ...e, props: { ...e.props, text: fixText(e.props.text) } })
  })

  on('ui.render', { component: 'UserMessage' }, async ($, e, next) => {
    if ((await $.store.get(KEY)) === true) return next(e)
    return next({ ...e, props: { ...e.props, text: fixText(e.props.text) } })
  })
}
