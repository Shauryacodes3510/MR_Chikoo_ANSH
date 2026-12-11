// Installs whisper.cpp + the English model used for word-level captions.
import path from 'node:path';
import { installWhisperCpp, downloadWhisperModel } from '@remotion/install-whisper-cpp';

export const WHISPER_DIR = path.resolve('whisper.cpp');
export const WHISPER_VERSION = '1.5.5';
// base.en: medium.en needs ~600MB extra RAM for its compute buffer and failed to load here.
export const WHISPER_MODEL = 'base.en';

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  await installWhisperCpp({ to: WHISPER_DIR, version: WHISPER_VERSION });
  await downloadWhisperModel({ model: WHISPER_MODEL, folder: WHISPER_DIR });
  console.log('Whisper ready in', WHISPER_DIR);
}
