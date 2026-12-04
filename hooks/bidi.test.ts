import { expect, test } from 'claude-code/testing'

import { fixText } from './bidi'

const RLM = '‏'
const LRI = '⁦'
const PDI = '⁩'

test('a Hebrew line opening with English reads right to left', () => {
  expect(fixText('Biceps הוא שריר')).toBe(`${RLM}${LRI}Biceps${PDI} הוא שריר`)
})

test('an English run stays whole, trailing period outside', () => {
  expect(fixText('השריר נקרא Biceps brachii.')).toBe(
    `${RLM}השריר נקרא ${LRI}Biceps brachii${PDI}.`,
  )
})

test('list markers stay ahead of the mark', () => {
  expect(fixText('- ROM של הברך')).toBe(`- ${RLM}${LRI}ROM${PDI} של הברך`)
})

test('English-only lines, code and links are untouched', () => {
  const src = 'plain English\n```\nקוד Hebrew\n```\nראה [link](https://x.io/a)'
  expect(fixText(src)).toBe(
    `plain English\n\`\`\`\nקוד Hebrew\n\`\`\`\n${RLM}ראה [${LRI}link${PDI}](https://x.io/a)`,
  )
})

test('running twice gives the same text', () => {
  const once = fixText('בדיקת ACL ו-MCL היום')
  expect(fixText(once)).toBe(once)
})
