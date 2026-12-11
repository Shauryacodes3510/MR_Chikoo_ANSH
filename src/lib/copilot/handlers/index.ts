import type { ScreenHandler } from '../types';
import { mcqHandler } from './mcq';
import { contentHandler } from './content';
import { fillBlankHandler } from './fillBlank';
import { matcherHandler } from './matcher';
import { eliminateWrongHandler } from './eliminateWrong';
import { sequenceHandler } from './sequence';
import { sentenceBuilderHandler } from './sentenceBuilder';
import { bucketSortHandler } from './bucketSort';
import { swipeHandler } from './swipe';
import { diagramHandler } from './diagram';

/** Registry of supported actions. Adding a screen type = add a handler here. */
export const HANDLERS: readonly ScreenHandler[] = [
  mcqHandler,
  contentHandler,
  fillBlankHandler,
  matcherHandler,
  eliminateWrongHandler,
  sequenceHandler,
  sentenceBuilderHandler,
  bucketSortHandler,
  swipeHandler,
  diagramHandler,
];

export const findHandlerByAction = (actionName: string): ScreenHandler | undefined =>
  HANDLERS.find(h => h.actionName === actionName);
