import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
export function launch() {
  return chromium.launch(existsSync(chromium.executablePath()) ? {} : {channel:'chrome'});
}
