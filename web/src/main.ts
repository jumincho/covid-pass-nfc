import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import galmuriBold from 'galmuri/dist/Galmuri11-Bold.woff2?url';
import './styles/main.css';
import { App } from './app';

/**
 * Galmuri is registered from script so that the canvas can wait for it: the scene draws its
 * sign and speech bubbles in the pixel font.
 */
async function loadPixelFont(): Promise<void> {
  const face = new FontFace('Galmuri11', `url(${galmuriBold}) format('woff2')`, { weight: '700', display: 'swap' });
  document.fonts.add(face);
  try {
    await face.load();
  } catch {
    // The page still works in the fallback font.
  }
}

const root = document.getElementById('app');
if (root) {
  void loadPixelFont().then(() => new App(root).start());
}
