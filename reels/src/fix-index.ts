// Separate entry for the World 4 · Lesson 2 patch clips, so src/Root.tsx doesn't need to change.
//   npx remotion render src/fix-index.ts w2l2-opener out/l2fix/opener.mp4 --muted
import { registerRoot } from 'remotion';
import { FixRoot } from './FixRoot';

registerRoot(FixRoot);
