// Screens rebuilt in HTML and SVG, so they are sharp at any size. A screen is { w, h, css, html }: drawn on a w by h
// design sheet, every length in em where 1em is 10 design pixels, so the whole screen scales with the width it gets.
// css is scoped under .scr-<name>. They stand where a picture of the same name stood in studies.js.
import cc4 from './cc4.js';
import ioi from './ioi.js';

export const SCREENS = { ...cc4, ...ioi };

export const screen = (name, alt) => {
  const s = SCREENS[name];
  return `<div class="scr-box" role="img" aria-label="${alt}"><div class="scr scr-${name}" aria-hidden="true" style="aspect-ratio:${s.w}/${s.h};font-size:${1000 / s.w}cqw">${s.html}</div></div>`;
};

export const screenCss =
  `.scr-box{container-type:inline-size;width:100%;background:#fff;outline:1px solid rgba(12,13,14,.12);outline-offset:-1px}` +
  `.scr{position:relative;overflow:hidden;text-align:left;font-family:Inter,sans-serif;line-height:1.3;letter-spacing:0;color:#1d1f21}` +
  `.scr *{box-sizing:border-box;margin:0;padding:0}` +
  Object.values(SCREENS).map((s) => s.css).join('');
