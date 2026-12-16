import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { isDismiss, isInterject, isNewChat, isWakeWord, wakeRemainder } from '../src/dismiss.ts'

const phrases = ['你退下吧', '退下吧']

describe('dismiss phrases', () => {
  it('matches a factory phrase exactly and ignores trailing punctuation', () => {
    assert.equal(isDismiss('你退下吧。', phrases), true)
    assert.equal(isDismiss('退下吧', phrases), true)
    assert.equal(isDismiss('  退下吧！ ', phrases), true)
    assert.equal(isDismiss('你退下吧。！', phrases), true)
  })

  it('matches a phrase contained in a longer sentence', () => {
    assert.equal(isDismiss('好的，你给我退下吧。', phrases), true)
    assert.equal(isDismiss('请你退下吧', phrases), true)
    assert.equal(isDismiss('退下吧，去查天气', phrases), true)
    assert.equal(isDismiss('今天天气很好，你退下吧', phrases), true)
  })

  it('ignores punctuation, spacing, full-width forms, and Latin case', () => {
    assert.equal(isDismiss('好 的 你 给 我 退 下 吧', phrases), true)
    assert.equal(isDismiss('好的，你给我退下吧……', phrases), true)
    assert.equal(isDismiss('OK, Please 退下吧 now.', phrases), true)
    assert.equal(isDismiss('你退下吧', ['  ！退下吧？ ']), true)
  })

  it('does not match a partial phrase or an empty list', () => {
    assert.equal(isDismiss('你退下', phrases), false)
    assert.equal(isDismiss('退下', phrases), false)
    assert.equal(isDismiss('你退下吧', []), false)
    assert.equal(isDismiss('。', ['。']), false)
    assert.equal(isDismiss('你退下吧。', ['  你退下吧。 ']), true)
  })

  it('matches an interject keyword anywhere in the sentence', () => {
    assert.equal(isInterject('大肥鱼，你给我把明天的也查一下', '大肥鱼'), true)
    assert.equal(isInterject('大 肥 鱼。', '大肥鱼'), true)
    assert.equal(isInterject('肥鱼把明天的也查一下', '大肥鱼'), false)
    assert.equal(isInterject('大肥', '大肥鱼'), false)
    assert.equal(isInterject('大肥鱼，再查一次', ''), false)
  })

  it('accepts the ASR homophone of an interject keyword but not a different sound', () => {
    assert.equal(isInterject('大飞鱼，把明天的也查一下', '大肥鱼'), true)
    assert.equal(isInterject('大飞鱼打开抖音。', '大肥鱼'), true)
    assert.equal(isInterject('大肥鱼', '大飞鱼'), true)
    assert.equal(isInterject('大飞机，把明天的也查一下', '大肥鱼'), false)
    assert.equal(isInterject('肥鱼', '大飞鱼'), false)
  })

  it('accepts one wrong leading syllable when the tail of the name is intact', () => {
    assert.equal(isInterject('贾飞鱼你个明天北京天气。', '大肥鱼'), true)
    assert.equal(isInterject('大灰鱼，停一下', '大肥鱼'), true)
    // The last syllable is the anchor: a different word keeps its own meaning.
    assert.equal(isInterject('大飞机，停一下', '大肥鱼'), false)
    // Dismissal stays strict, so an ordinary sentence never ends the turn by accident.
    assert.equal(isDismiss('坐下吧', ['退下吧']), false)
    assert.equal(isDismiss('退着吧', ['退下吧']), false)
  })

  it('accepts a toneless homophone of a two-syllable-or-longer dismiss phrase', () => {
    assert.equal(isDismiss('推下吧', ['退下吧']), true)
    assert.equal(isDismiss('腿下吧', ['退下吧']), true)
    assert.equal(isDismiss('推下', ['退下']), true)
    assert.equal(isDismiss('好的，你退下吧。', ['退下吧']), true)
    assert.equal(isDismiss('坐下吧', ['退下吧']), false)
    assert.equal(isDismiss('飞下吧', ['退下吧']), false)
    assert.equal(isDismiss('走吧', ['走吧']), true, 'short phrases still match exactly')
  })
})

describe('new chat phrases', () => {
  it('matches the fixed keyword exactly and ignores trailing punctuation', () => {
    assert.equal(isNewChat('新开对话', ['新开对话']), true)
    assert.equal(isNewChat('新开对话。', ['新开对话']), true)
    assert.equal(isNewChat('  新开对话！ ', ['新开对话']), true)
  })

  it('matches a keyword contained in a longer sentence', () => {
    assert.equal(isNewChat('帮我新开对话', ['新开对话']), true)
    assert.equal(isNewChat('新开对话吧，顺便查下天气', ['新开对话']), true)
    assert.equal(isNewChat('好的，我新开对话', ['新开对话']), true)
  })

  it('ignores punctuation, spacing, full-width forms, and Latin case', () => {
    assert.equal(isNewChat('新 开 对 话', ['新开对话']), true)
    assert.equal(isNewChat('新开对话……', ['新开对话']), true)
    assert.equal(isNewChat('OK, 新开对话 now.', ['新开对话']), true)
    assert.equal(isNewChat('新开对话', ['  ！新开对话？ ']), true)
  })

  it('never matches an empty list or an unrelated sentence', () => {
    assert.equal(isNewChat('新开对话', []), false, 'an empty list means the feature is off')
    assert.equal(isNewChat('查一下今天的天气', ['新开对话']), false)
    assert.equal(isNewChat('新开', ['新开对话']), false)
    assert.equal(isNewChat('新开对话', ['  ']), false, 'a blank phrase normalizes to nothing')
  })

  it('accepts the ASR homophone of a two-syllable-or-longer keyword', () => {
    assert.equal(isNewChat('新开对话', ['新开对话']), true)
    assert.equal(isNewChat('新开对化', ['新开对话']), true)
    // One syllable stays exact: every homophone would match it.
    assert.equal(isNewChat('新', ['新']), true)
    assert.equal(isNewChat('新开对话', ['聊']), false)
  })

  it('accepts any synonym in the list', () => {
    const phrases = ['新开对话', '开个新对话']
    assert.equal(isNewChat('开个新对话', phrases), true)
    assert.equal(isNewChat('帮我开个新对话', phrases), true)
    assert.equal(isNewChat('查天气', phrases), false)
  })
})

describe('wake words', () => {
  it('matches a wake word exactly', () => {
    assert.equal(isWakeWord('你好大肥鱼', ['你好大肥鱼']), true)
    assert.equal(isWakeWord('你好大肥鱼。', ['你好大肥鱼']), true)
    assert.equal(isWakeWord('  你好大肥鱼  ', ['你好大肥鱼']), true)
  })

  it('matches a wake word inside a longer sentence', () => {
    assert.equal(isWakeWord('你好大肥鱼，帮我查下天气', ['你好大肥鱼']), true)
    assert.equal(isWakeWord('那个你好大肥鱼现在干嘛呢', ['你好大肥鱼']), true)
  })

  it('never matches an empty list or an unrelated sentence', () => {
    assert.equal(isWakeWord('你好大肥鱼', []), false, 'no wake word means nothing to hear')
    assert.equal(isWakeWord('查一下今天的天气', ['你好大肥鱼']), false)
    assert.equal(isWakeWord('你好大肥鱼', ['  ']), false, 'a blank phrase matches nothing')
  })

  it('accepts the ASR homophone of a long wake word', () => {
    // The recognizer mangles a name often enough that the tolerant pinyin rule
    // is what makes the wake word usable while the agent is working.
    assert.equal(isWakeWord('你好大肥余', ['你好大肥鱼']), true)
  })

  it('reports the text after a leading wake word', () => {
    assert.equal(wakeRemainder('你好大肥鱼', ['你好大肥鱼']), '')
    assert.equal(wakeRemainder('你好大肥鱼帮我查下天气', ['你好大肥鱼']), '帮我查下天气')
    assert.equal(wakeRemainder('你好大肥鱼，帮我查下天气', ['你好大肥鱼']), '，帮我查下天气')
    assert.equal(wakeRemainder('查下天气', ['你好大肥鱼']), '')
  })
})
