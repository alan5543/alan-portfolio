// makes the pictures shown when somebody shares a link, src/t/share-*.jpg. Run with the page served, then build again
import { fileURLToPath } from 'node:url'
import { AT, open, run } from './kit.mjs'

const part = (name, dir) => async () => {
  const p = await open({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' }, '', AT + dir)
  await p.addStyleTag({ content: '.top, .pick, .hold, .words .go { display: none !important } .words { top: 50% !important } h1 { font-size: 84px !important } .say { font-size: 25px !important; max-width: 20em }' })
  await p.waitForTimeout(600)
  await p.screenshot({ path: fileURLToPath(new URL(`../src/t/share-${name}.jpg`, import.meta.url)), type: 'jpeg', quality: 88 })
}
await run({ en: part('en', ''), 'zh-hant': part('zh-hant', 'zh-hant/'), 'zh-hans': part('zh-hans', 'zh-hans/') })
