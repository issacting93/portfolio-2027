// What the display shows. Each page is HTML; app.js lays it over the glass, or under the device on a phone.
import { ABOUT, RECORDS } from './data.js';
const wrap = (head, body, cls = '') => `<header><i class="dot"></i><span>${head}</span></header><div class="rule"></div><div class="body ${cls}">${body}</div>`;

export function page(S) {
  const r = RECORDS[S.rec];
  if (S.page === 'index')
    return wrap(
      'Index',
      `<ol class="list">${RECORDS.map((q, i) => `<li><button data-rec="${i}"${i === S.rec ? ' aria-current="true"' : ''}><b>${q.name}</b><span>${q.kind}</span><em>${q.when}</em></button></li>`).join('')}<li><button data-about="1"><b>About Issac Ting</b><span>HCI researcher</span><em>New York</em></button></li></ol>`,
    );
  if (S.page === 'about')
    return wrap(
      'Issac Ting · HCI researcher',
      `<h2>${ABOUT.title}</h2><p>${ABOUT.text}</p><dl>${ABOUT.path.map(([a, b, c]) => `<div><dt>${a}</dt><dd><b>${b}</b>${c}</dd></div>`).join('')}</dl>`,
      'about',
    );
  return wrap(r.head, `<h2>${r.title}</h2><p>${r.text}</p><div class="shot tint"><img src="${r.thumb[0]}" alt="${r.thumb[1]}"></div>`, 'cover');
}
