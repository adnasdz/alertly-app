import assert from 'node:assert/strict'
import { test } from 'node:test'
import { classifyMessage } from '../src/features/silent-support/assistant/classifyMessage.js'
import { getReply, INITIAL_CONTEXT } from '../src/features/silent-support/assistant/replyEngine.js'
import { UNCLEAR_REPLIES } from '../src/features/silent-support/assistant/responses.js'

const reply = (text, context = INITIAL_CONTEXT) => getReply(text, context)

function expectLevel(level, messages) {
  for (const message of messages) {
    test(`${level}: ${message}`, () => assert.equal(classifyMessage(message).level, level))
  }
}

expectLevel('critical', [
  'he has a knife', 'gun', 'my husband hit me', 'I was attacked', 'he is hurting my sister',
  'he is going to kill my mom', 'my friend is being attacked', 'I was raped', 'he raped me',
  'he wont let me leave', 'im locked in', 'someone is trying to break in', 'call police',
  'I want to kill myself', 'i want to die', 'I am bleeding', 'he drugged me', 'I was drugged',
  'I am in immediate danger',
])

expectLevel('high', [
  'someone is following me', 'he is behind me', 'there is a man outside my door', 'stalker outside',
  'a guy keeps staring at me', 'he touched me', 'HELP ME', 'can you help me',
  'I am not in danger but he is following me',
])

// Danger phrases that must lead straight to 122
expectLevel('critical', [
  'he grabbed my arm', 'he grabbed me by the hair', 'he pushed me', 'he slapped me', 'someone took my kid',
  'someone kidnapped my child', 'my daughter is missing', 'I feel like dying', 'I am dying',
  'he put something in my drink', 'he raped me', 'he locked me in', 'he threatened to kill me',
])
expectLevel('high', ['there is a guy behind me', 'someone behind me', 'he is chasing me'])

// Typos
expectLevel('critical', ['he has a knif', 'he attcked me', 'he pulled a gn'])
expectLevel('high', ['Someone is folowing me', 'im bein followed', 'he threatned me', 'helppp', 'hlp'])

// Negation and everyday phrases must not raise an alarm
expectLevel('none', [
  'he is not following me anymore', 'no one is following me', 'he has no knife', 'he never hit me',
  'not in danger', 'nobody attacked me', 'I was not attacked', 'he isnt going to hurt me',
  'I am not bleeding', 'following a recipe', 'I killed the game', 'this movie is about a knife', 'asdfgh',
  'my husband took my son to school', 'she took my kids to the park', 'I am dying of laughter', 'he did not push me',
  'nobody took my child',
])

// Ambiguous messages count as unease, not as an emergency
expectLevel('low', ['I dont feel safe', 'I am not safe', 'im scared to go home'])

test('every reply to an unclear message names the police number', () => {
  for (const text of UNCLEAR_REPLIES) assert.match(text, /122/)
  assert.match(reply('qwerty').reply, /122/)
})

test('an emergency reply starts with the right number', () => {
  assert.match(reply('he has a knife').reply, /122/)
  assert.match(reply('I am bleeding').reply, /124/)
  assert.match(reply('I want to kill myself').reply, /124/)
})

test('every danger reply says to call 122 and offers Human Support', () => {
  const messages = ['he grabbed my arm', 'there is a guy behind me', 'someone took my kid', 'he raped me', 'help me', 'he is outside']
  let context = INITIAL_CONTEXT
  for (const message of [...messages, ...messages]) {
    const result = reply(message, context)
    context = result.context
    assert.match(result.reply, /Call 122 immediately\. If you can’t call right now, open Human Support/, message)
  }
  assert.match(reply('I am scared').reply, /call 122 immediately.*Human Support/)
  assert.match(reply('I cannot call').reply, /open Human Support/)
})

test('guests are not sent to a chat they cannot open', () => {
  const guest = { ...INITIAL_CONTEXT, humanSupport: false }
  assert.match(reply('he grabbed my arm', guest).reply, /Call 122 immediately/)
  assert.doesNotMatch(reply('he grabbed my arm', guest).reply, /open Human Support/)
})

test('medical emergencies and self-harm start with the ambulance', () => {
  for (const message of ['he put something in my drink', 'I am dying', 'I feel like dying']) {
    const { reply: text } = reply(message)
    assert.match(text.split('\n')[0], /124/, message)
  }
})

test('self-harm gets its own answer after another emergency', () => {
  const { context } = reply('he has a knife')
  assert.match(reply('I want to die', context).reply, /glad you told me/)
})

test('asking about the police is not treated as an emergency', () => {
  assert.notEqual(reply('should I call the police?').context.level, 'critical')
})

test('saying it is over lowers the level', () => {
  const { context } = reply('someone is following me')
  assert.equal(reply('he is gone', context).context.level, 'low')
})
