import { describe, it, expect } from 'vitest';
import {
  ChikooTelegramBot, cleanTelegramReply, command, isAddressedToBot, moderationReason, splitMessage, stripBotMention,
  type TelegramApi, type TgMessage,
} from './telegram';
import { DEFAULT_CONFIG, type Brain } from './brain';
import { InMemoryDailyCounter } from './dailyCap';

const BOT = { id: 999, username: 'Mrchikoobot' };
const kid = { id: 1, first_name: 'Aarav' };
const msg = (over: Partial<TgMessage> = {}): TgMessage => ({
  message_id: 10,
  chat: { id: -100, type: 'supergroup' },
  from: kid,
  text: 'hello',
  ...over,
});

describe('group addressing', () => {
  it('private chat always answers', () => {
    expect(isAddressedToBot(msg({ chat: { id: 1, type: 'private' } }), BOT)).toBe(true);
  });
  it('group: only when tagged, replied to, or /chikoo', () => {
    expect(isAddressedToBot(msg({ text: 'kal test hai' }), BOT)).toBe(false);
    expect(isAddressedToBot(msg({ text: '@mrchikoobot ye samjha' }), BOT)).toBe(true);
    expect(isAddressedToBot(msg({ text: 'ok', reply_to_message: msg({ from: { id: 999, is_bot: true } }) }), BOT)).toBe(true);
    expect(isAddressedToBot(msg({ text: '/chikoo 2+2?' }), BOT)).toBe(true);
    expect(isAddressedToBot(msg({ text: '/chikoo@Mrchikoobot 2+2?' }), BOT)).toBe(true);
    expect(isAddressedToBot(msg({ text: 'ok', reply_to_message: msg({ from: { id: 2 } }) }), BOT)).toBe(false);
  });
  it('strips the mention and reads commands', () => {
    expect(stripBotMention('@Mrchikoobot x² + 5x + 6 solve kar', BOT.username)).toBe('x² + 5x + 6 solve kar');
    expect(command('/reset@Mrchikoobot', BOT.username)).toBe('reset');
    expect(command('/start', BOT.username)).toBe('start');
    expect(command('reset karo', BOT.username)).toBeNull();
  });
});

describe('moderation', () => {
  it('flags gaali, phone numbers and links', () => {
    expect(moderationReason(msg({ text: 'abe chutiya' }))).toBe('gaali');
    expect(moderationReason(msg({ text: 'call me 98765 43210' }))).toBe('phone');
    expect(moderationReason(msg({ text: 'mera no +919876543210' }))).toBe('phone');
    expect(moderationReason(msg({ text: 'dekh youtube.com/watch?v=1' }))).toBe('link');
    expect(moderationReason(msg({ text: 'join t.me/freestuff' }))).toBe('link');
    expect(moderationReason(msg({ text: 'x', entities: [{ type: 'text_link', offset: 0, length: 1, url: 'https://evil.example' }] }))).toBe('link');
  });
  it('leaves normal study messages alone', () => {
    expect(moderationReason(msg({ text: '3.14 × 25 = 78.5, sahi hai?' }))).toBeNull();
    expect(moderationReason(msg({ text: 'Area = 1234567 sq m' }))).toBeNull();
    expect(moderationReason(msg({ text: 'app pe dekh learn.mrchikoo.com' }))).toBeNull();
    expect(moderationReason(msg({ text: 'e.g. photosynthesis' }))).toBeNull();
  });
});

describe('formatting', () => {
  it('turns markdown / LaTeX into plain Telegram text', () => {
    expect(cleanTelegramReply('**Step 1:** $x^2$ \\times 2')).toBe('Step 1: x^2 × 2');
    expect(cleanTelegramReply('\\frac{1}{2}')).toBe('(1)/(2)');
  });
  it('splits long replies under the Telegram limit', () => {
    const parts = splitMessage('line\n'.repeat(2000), 4000);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.every((p) => p.length <= 4000)).toBe(true);
  });
});

function fakeBot(opts: { admin?: boolean; cap?: number } = {}) {
  const calls: { method: string; body: any }[] = [];
  const api: TelegramApi = {
    async call(method: string, body: any = {}) {
      calls.push({ method, body });
      if (method === 'getMe') return { id: BOT.id, username: BOT.username } as any;
      if (method === 'getChatMember') return { status: opts.admin ? 'administrator' : 'member' } as any;
      return true as any;
    },
    async download() {
      return Buffer.from('img');
    },
  };
  const brain = { config: { ...DEFAULT_CONFIG, telegram: { ...DEFAULT_CONFIG.telegram, dailyMessagesPerUser: opts.cap ?? 40 } } } as Brain;
  const asked: any[] = [];
  const bot = new ChikooTelegramBot({
    api,
    geminiApiKey: 'k',
    loadBrain: async () => brain,
    counter: new InMemoryDailyCounter(),
    log: () => {},
    ask: async (o) => {
      asked.push(o);
      return { reply: `jawab ${asked.length}`, usage: { input: 1, output: 1 } };
    },
  });
  const sent = () => calls.filter((c) => c.method === 'sendMessage').map((c) => c.body.text);
  return { bot, calls, asked, sent };
}

describe('ChikooTelegramBot', () => {
  it('answers in private chat and remembers the conversation', async () => {
    const f = fakeBot();
    await f.bot.handleUpdate({ update_id: 1, message: msg({ chat: { id: 1, type: 'private' }, text: 'AI kya hai' }) });
    await f.bot.handleUpdate({ update_id: 2, message: msg({ chat: { id: 1, type: 'private' }, text: 'samajh nahi aaya' }) });
    expect(f.sent()).toEqual(['jawab 1', 'jawab 2']);
    expect(f.asked[1].history.map((h: any) => h.text)).toEqual(['AI kya hai', 'jawab 1']);
  });
  it('ignores Telegram retries of the same update', async () => {
    const f = fakeBot();
    const u = { update_id: 7, message: msg({ chat: { id: 1, type: 'private' } }) };
    await f.bot.handleUpdate(u);
    await f.bot.handleUpdate(u);
    expect(f.asked).toHaveLength(1);
  });
  it('stays quiet in a group unless tagged', async () => {
    const f = fakeBot();
    await f.bot.handleUpdate({ update_id: 1, message: msg({ text: 'kal maths ka test hai' }) });
    expect(f.asked).toHaveLength(0);
    await f.bot.handleUpdate({ update_id: 2, message: msg({ text: '@Mrchikoobot pythagoras samjha' }) });
    expect(f.asked[0].text).toBe('pythagoras samjha');
    expect(f.asked[0].inGroup).toBe(true);
  });
  it('deletes a phone number from a kid and warns, but not from an admin', async () => {
    const f = fakeBot();
    await f.bot.handleUpdate({ update_id: 1, message: msg({ text: 'mera number 9876543210' }) });
    expect(f.calls.some((c) => c.method === 'deleteMessage')).toBe(true);
    expect(f.sent()[0]).toMatch(/phone number/);
    const g = fakeBot({ admin: true });
    await g.bot.handleUpdate({ update_id: 1, message: msg({ text: 'helpline 9876543210' }) });
    expect(g.calls.some((c) => c.method === 'deleteMessage')).toBe(false);
  });
  it('sends photos to the brain', async () => {
    const f = fakeBot();
    await f.bot.handleUpdate({ update_id: 1, message: msg({ chat: { id: 1, type: 'private' }, text: undefined, caption: 'ye solve kar', photo: [{ file_id: 'a', width: 10, height: 10 }, { file_id: 'b', width: 800, height: 600 }] }) });
    expect(f.asked[0].media.mimeType).toBe('image/jpeg');
    expect(f.asked[0].text).toBe('ye solve kar');
  });
  it('daily cap stops the brain call', async () => {
    const f = fakeBot({ cap: 1 });
    await f.bot.handleUpdate({ update_id: 1, message: msg({ chat: { id: 1, type: 'private' }, text: 'a' }) });
    await f.bot.handleUpdate({ update_id: 2, message: msg({ chat: { id: 1, type: 'private' }, text: 'b' }) });
    expect(f.asked).toHaveLength(1);
    expect(f.sent()[1]).toMatch(/Kal milte hain/);
  });
  it('/reset clears memory', async () => {
    const f = fakeBot();
    const p = { chat: { id: 1, type: 'private' as const } };
    await f.bot.handleUpdate({ update_id: 1, message: msg({ ...p, text: 'a' }) });
    await f.bot.handleUpdate({ update_id: 2, message: msg({ ...p, text: '/reset' }) });
    await f.bot.handleUpdate({ update_id: 3, message: msg({ ...p, text: 'b' }) });
    expect(f.asked[1].history).toEqual([]);
  });
});
