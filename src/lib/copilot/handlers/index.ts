import type { ScreenHandler } from '../types';
import { mcqHandler } from './mcq';
import { contentHandler } from './content';
import { fillBlankHandler } from './fillBlank';
import { matcherHandler } from './matcher';
import { eliminateWrongHandler } from './eliminateWrong';
import { sequenceHandler } from './sequence';
import { sentenceBuilderHandler } from './sentenceBuilder';

/** Registry of supported actions. Adding a screen type = add a handler here. */
export const HANDLERS: readonly ScreenHandler[] = [
  mcqHandler,
  contentHandler,
  fillBlankHandler,
  matcherHandler,
  eliminateWrongHandler,
  sequenceHandler,
  sentenceBuilderHandler,
];

export const findHandlerByAction = (actionName: string): ScreenHandler | undefined =>
  HANDLERS.find(h => h.actionName === actionName);
