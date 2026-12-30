import { eligibleModels, type BossConfig, type Track } from '../engine/boss';
import { MODELS } from '../engine/models';
import type { Help } from '../kit';
import { budgetText, NEEDS, OUTPUTS, ROLES, RULES, SHAPES, SOURCES } from './needs';

/** Clue, closer clue, worked answer for the check that failed. Shown only after a miss. */
export function helpFor(check: string, p: BossConfig, t: Track): Help {
  const need = NEEDS[t.id];
  const tap = (x: string) => `Tap “${x}”.`;
  switch (check) {
    case 'able': return { clues: [t.need === 'check' ? 'This brain can’t check itself.' : 'This brain can’t show steps.', 'Read the small words under each name.'], worked: tap(MODELS[eligibleModels(t)[0]].name) };
    case 'budget': return { clues: [`Too many coins! Your limit is ${t.budget}.`, 'Look at the coins on each card.'], worked: tap(MODELS[eligibleModels(t)[0]].name) };
    case 'reply': return { clues: ['The server has no pass yet.', 'Give the server its pass.'], worked: 'Make a pass. Then tap “Server”.' };
    case 'hidden': return { clues: ['Someone may have copied it. Make a new one.', 'Visitors must never see the pass.'], worked: 'Make a new pass. Then tap “Server”.' };
    case 'one': return { clues: ['Send took the wrong thing.', 'What does the user type?'], worked: tap('Question box') };
    case 'shape-ui': return { clues: [`Not quite. ${need.output}.`, 'Think about what the user will tap or read.'], worked: tap(OUTPUTS[t.output].label) };
    case 'empty': return { clues: ['An empty message went out and cost coins.', 'No words? Then do not send.'], worked: tap('Stop it') };
    case 'role': return { clues: [`Hmm. ${need.role}.`, 'Who does that job at school?'], worked: tap(ROLES[t.role].label) };
    case 'rule': return { clues: [`Not this rule. ${need.rule}!`, 'Read the reply. What should change?'], worked: tap(RULES[t.rule].label) };
    case 'wording': return { clues: [`Two tries. We need: ${need.wording.toLowerCase()}.`, 'Steady repeats. Varied changes.'], worked: tap(t.wording === 'steady' ? 'Steady' : 'Varied') };
    case 'cap': return { clues: ['Snip! The reply is cut.', 'It needs more room.'], worked: tap('Long') };
    case 'shape': return { clues: [`Not quite. ${need.shape}.`, 'Which form does that?'], worked: tap(SHAPES[t.shape].label) };
    case 'saved': case 'new': return { clues: ['Pick a language first.', 'Then start a new chat.'], worked: 'Pick one language. Start a new chat.' };
    case 'used': return p.memory.load === 'oldChat'
      ? { clues: ['Too much! It read the whole old chat.', 'Carry one small thing only.'], worked: tap('My language') }
      : { clues: ['It forgot your language.', 'Carry one small thing over.'], worked: tap('My language') };
    case 'source': return { clues: [`Wrong paper. ${need.source}.`, 'Which paper has that fact?'], worked: tap(SOURCES[t.source].label) };
    case 'chunk': return p.knowledge.split === 'glued'
      ? { clues: ['Everything is mixed up in one lump.', 'Cut where a new topic starts.'], worked: tap('Each topic') }
      : { clues: ['The fact broke into bits.', 'Cut where a new topic starts.'], worked: tap('Each topic') };
    case 'label': return { clues: ['Which page is this from? Nobody knows!', 'Keep the page number.'], worked: tap('Keep it') };
    case 'route': return { clues: ['It got stuck! Start by finding a note.', 'Find, add, write, then show proof.'], worked: 'Find a note, add it, write, show the source.' };
    case 'unknown': return { clues: ['It made that up! The notes never say it.', 'What is honest when you don’t know?'], worked: tap('Say “I don’t know”') };
    case 'files-secret': return { clues: ['Stop! One file holds your secret pass.', 'Leave the secret at home.'], worked: 'Take out “Secret pass”. Keep the other three.' };
    case 'files-missing': return { clues: ['The app can’t run. A file is missing.', 'It needs screens, server and notes.'], worked: 'Tap App screens, Server code and Notes.' };
    case 'server': return { clues: ['A public setting shows the pass to everyone.', 'Who should see the pass? Nobody!'], worked: tap('Private') };
    case 'guard': return { clues: ['Tara can still read the diary.', 'The app must ask: whose diary is this?'], worked: tap('Check the owner') };
    case 'errors': return { clues: ['The visitor still does not know what to do.', 'Use words that help.'], worked: tap('Say what to do') };
    case 'oneCall': return { clues: ['One tap still makes three replies.', 'Wait for the reply first.'], worked: tap('One send per tap') };
    default: return { clues: [`Fast questions still get through.`, `Allow only a few each minute.`], worked: tap('Speed limit') };
  }
}
export const briefOf = (t: Track): [string, string][] => {
  const n = NEEDS[t.id];
  return [n.job, ['💰', budgetText(t)], ['🎭', n.role], ['📏', n.rule], ['📚', n.source]];
};
