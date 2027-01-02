/** Four close-up scenes for the homepage. Drawn at build time, with country-profile tokens. */
const ink = '#243149', violet = '#6754cf', teal = '#177f72';
const outline = `stroke="${ink}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
const text = (x, y, value, size = 14, color = ink, weight = 600) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}">${value}</text>`;
const animate = (inner, cls, delay = 0) => `<g class="summary-${cls}" style="animation-delay:${delay}s">${inner}</g>`;
const tick = (x, y) => `<g transform="translate(${x} ${y})"><circle r="12" fill="#dcf4e8"/><path d="M-5 0 -1 4 6 -4" fill="none" stroke="${teal}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`;

function setting(tint = '#f0edfc') {
  return `<defs><linearGradient id="summary-sky" x2="0" y2="1"><stop stop-color="${tint}"/><stop offset="1" stop-color="#fafbf9"/></linearGradient><radialGradient id="summary-glow"><stop stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <rect width="800" height="450" fill="url(#summary-sky)"/><ellipse cx="415" cy="200" rx="350" ry="235" fill="url(#summary-glow)"/>
    <path d="M0 375 Q400 349 800 375 V450 H0Z" fill="#e1e6ed" opacity=".6"/><path d="M30 375 H770" stroke="#c9d1dd" stroke-width="1.5"/>
    <g fill="none" stroke="#d7ddeb" stroke-width="1.5"><rect x="35" y="45" width="115" height="190" rx="55"/><path d="M92 45 V235 M35 140 H150"/><rect x="680" y="62" width="75" height="115" rx="8"/></g>
    <path d="M721 374 V302 M721 336 Q680 333 691 309 Q722 307 721 336 M722 320 Q752 314 744 292 Q719 296 722 320" fill="#b5cfc4" stroke="#82aa99" stroke-width="2"/><path d="M701 351 H741 L735 378 H708Z" fill="#d3b29f"/>`;
}

/** Adult proportions, asymmetrical poses and small facial expressions; geometry and motion are separate. */
function character(x, customer = false, gesture = 'show') {
  const skin = customer ? '#b67e53' : '#875438';
  const shirt = customer ? '#54878b' : violet;
  const head = `<path d="M-8 -231 V-215 H9 V-232" fill="${skin}" ${outline}/>
    ${!customer ? `<circle cx="-4" cy="-288" r="15" fill="#302b32"/>` : ''}
    <ellipse cx="0" cy="-253" rx="23" ry="29" fill="${skin}" ${outline}/>
    <path d="M-23 -254 Q-29 -287 0 -286 Q28 -286 24 -257 Q10 -266 4 -272 Q-6 -258 -23 -254Z" fill="${customer ? '#3e3330' : '#302b32'}" ${outline}/>
    <path d="M-14 -253 Q-10 -256 -6 -253 M6 -253 Q10 -256 14 -253" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>
    <g class="summary-eyes"><ellipse cx="-10" cy="-248" rx="2" ry="2.6" fill="${ink}"/><ellipse cx="10" cy="-248" rx="2" ry="2.6" fill="${ink}"/></g>
    <path d="M0 -248 -3 -239 H1" fill="none" stroke="#6c4436" stroke-width="1.5" stroke-linecap="round"/>
    ${customer ? `<path d="M-19 -241 Q-15 -222 0 -223 Q17 -224 20 -242 Q10 -232 0 -234 Q-10 -232 -19 -241" fill="#46352f"/>` : ''}
    <path d="M-7 -235 Q0 -229 8 -235" fill="none" stroke="${customer ? '#ffe1bf' : '#4d2930'}" stroke-width="2" stroke-linecap="round"/>`;
  const arm = gesture === 'show'
    ? `<path d="M20 -204 Q38 -187 40 -166 L67 -181" fill="none" stroke="${shirt}" stroke-width="19" stroke-linecap="round"/><path d="M63 -179 77 -186 M72 -183 78 -178" fill="none" stroke="${skin}" stroke-width="10" stroke-linecap="round"/>`
    : `<path d="M20 -204 Q43 -178 34 -141" fill="none" stroke="${shirt}" stroke-width="19" stroke-linecap="round"/><path d="M34 -145 33 -131" stroke="${skin}" stroke-width="10" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} 380) ${customer ? 'scale(-1 1)' : ''}">
    <ellipse cy="1" rx="43" ry="8" fill="#29384e" opacity=".12"/>
    <path d="M-23 -122 -20 -10 H-5 L0 -107 8 -10 H24 L25 -122Z" fill="#354359" ${outline}/>
    <path d="M-22 -13 Q-34 -8 -30 0 H-4 V-12 M8 -12 V0 H35 Q36 -8 23 -13" fill="#273247" ${outline}/>
    <path d="M-21 -207 Q0 -220 22 -207 L28 -118 Q0 -108 -28 -118Z" fill="${shirt}" ${outline}/>
    ${customer ? `<path d="M-15 -203 -20 -119 H21 L15 -203 -1 -194Z" fill="#246a5b"/><rect x="-10" y="-161" width="22" height="22" rx="3" fill="none" stroke="#9dcbb9" stroke-width="2"/>` : `<path d="M-11 -214 0 -168 12 -214" fill="#f8f6ff"/><path d="M-12 -212 -18 -186 -4 -176 -13 -161 M12 -212 18 -186 4 -176 13 -161" fill="none" stroke="#493d9a" stroke-width="2"/>`}
    <path d="M-22 -203 Q-39 -167 -28 -138" fill="none" stroke="${shirt}" stroke-width="19" stroke-linecap="round"/><path d="M-28 -141 -25 -129" stroke="${skin}" stroke-width="10" stroke-linecap="round"/>
    <g class="summary-gesture">${arm}</g>${animate(head, 'nod', customer ? .4 : 0)}
  </g>`;
}

function paper(x, y, w, h, title, number, body, color = violet) {
  return `<g transform="translate(${x} ${y})"><rect x="5" y="9" width="${w}" height="${h}" rx="14" fill="#26304f" opacity=".08"/><rect width="${w}" height="${h}" rx="14" fill="#fff" stroke="#cbd3e1" stroke-width="1.5"/>
    <rect x="17" y="18" width="27" height="27" rx="8" fill="${color}"/>${text(25, 37, 'C', 16, '#fff', 800)}${text(54, 28, title, 10, '#637088', 800)}${text(54, 45, number, 12)}
    <path d="M18 61 H${w - 18}" stroke="#e5e9f1"/>${body}</g>`;
}
const lines = (w, y = 82) => [0, 1, 2].map((i) => `<rect x="18" y="${y + i * 15}" width="${w - 36 - (i % 2) * 25}" height="5" rx="2.5" fill="#e7ebf3"/>`).join('');
function badge(x, y, label, delay = 0) {
  return `<g transform="translate(${x} ${y})">${animate(`<rect width="168" height="35" rx="17.5" fill="#e5f5ec" stroke="#c6e6d5"/>${tick(20, 17)}${text(40, 22, label, 12, teal, 750)}`, 'badge', delay)}</g>`;
}
const arrow = (x, y, width = 50) => `<g transform="translate(${x} ${y})">${animate(`<path d="M0 0 H${width} m-8 -7 8 7 -8 7" fill="none" stroke="${violet}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`, 'flow', .5)}</g>`;

export const SCENES = {
  agreement: () => `${setting()}${character(145)}${character(655, true)}
    ${animate(paper(271, 53, 258, 284, 'QUOTATION', 'QUO-0221', `
      ${text(18, 89, '40 × Tomato paste', 14)}${text(18, 112, 'Price per carton', 11, '#637088')}
      ${text(18, 146, '⟦m:quo.price⟧', 15, '#8993a5')}<path d="M18 140 H99" stroke="#8993a5" stroke-width="1.3"/>
      ${animate(text(112, 146, '⟦m:quo.offer⟧', 24, teal, 800), 'reveal', .5)}
      <rect x="18" y="164" width="222" height="38" rx="8" fill="#eff8f4"/>${text(29, 180, 'Within ⟦n:sales⟧’s', 11, teal)}${text(29, 194, 'discount limit', 11, teal)}
      <path d="M18 225 H240" stroke="#e5e9f1"/>${text(18, 248, 'Total incl. ⟦t:label⟧', 11, '#637088')}${text(18, 271, '⟦m:quo.total⟧', 20, ink, 800)}`), 'paper', .1)}
    ${badge(316, 348, 'Price agreed', 1)}
    <g transform="translate(46 57)">${animate(`<rect width="122" height="36" rx="18" fill="#fff"/>${text(17, 24, 'That works.', 15)}`, 'reveal', 1.2)}</g>
    <g transform="translate(622 57)">${animate(`<rect width="138" height="36" rx="18" fill="#fff"/>${text(16, 24, 'Let’s go ahead.', 15)}`, 'reveal', 1.5)}</g>`,

  paperwork: () => `${setting('#eceffc')}${character(104, false, 'rest')}
    ${animate(paper(208, 116, 161, 200, 'QUOTATION', 'QUO-0221', `${lines(161)}${text(18, 157, 'Agreed', 17, teal, 800)}${text(18, 181, '40 cartons', 13)}`), 'paper')}
    ${arrow(382, 213, 44)}
    <path d="M426 213 H442 V125 H473 M442 213 V299 H473" fill="none" stroke="#b7aedf" stroke-width="2" stroke-dasharray="4 6"/>
    ${animate(paper(480, 47, 231, 170, 'INVOICE', 'INV-0412', `${text(18, 90, '40 × Tomato paste', 14)}${text(18, 119, '⟦m:quo.total⟧', 23, ink, 800)}${text(18, 146, 'Ready to send', 11, teal)}`), 'paper', .6)}
    ${animate(paper(480, 238, 231, 133, 'SALES ORDER', 'SO-0187', `${text(18, 91, '40 cartons · Main store', 13)}${tick(201, 88)}`), 'paper', 1)}
    ${badge(266, 350, 'No retyping', 1.6)}`,

  delivery: () => `${setting('#eef5ee')}
    <g opacity=".65" fill="none" stroke="#bfcec7" stroke-width="2"><path d="M33 322 V170 H249 V322 M33 215 H249 M33 268 H249 M105 170 V322 M178 170 V322"/></g>
    ${[0, 1, 2].map((i) => `<g transform="translate(${48 + i * 69} ${i % 2 ? 231 : 178})"><rect width="48" height="35" rx="3" fill="#d9b591" stroke="#ae8967"/><path d="M24 0 V35" stroke="#f6dfbe" stroke-width="9"/></g>`).join('')}
    <g transform="translate(75 285)">${animate(`<path d="M0 0 H251 V70 H0Z M251 21 H294 L320 49 V70 H251Z" fill="#f5f7fc" ${outline}/><path d="M265 28 H288 L307 48 H265Z" fill="#b7d5e4"/><rect x="20" y="15" width="98" height="29" rx="7" fill="${violet}"/>${text(34, 35, 'Clafina', 16, '#fff', 800)}${[54, 274].map((x) => `<circle cx="${x}" cy="73" r="19" fill="${ink}"/><circle cx="${x}" cy="73" r="8" fill="#a9b5c6"/>`).join('')}`, 'truck', .1)}</g>
    ${arrow(382, 254, 41)}${character(662, true)}
    ${animate(paper(426, 63, 180, 207, 'WAYBILL', 'WB-0097', `${text(18, 91, '40 cartons delivered', 12)}${lines(180, 108)}<path class="summary-signature" d="M24 174 q12 -30 16 -9 t21 -2 q8 -19 12 0 t27 -6 l32 -3" fill="none" stroke="${teal}" stroke-width="2.3" stroke-linecap="round"/>${text(18, 195, 'Signed · ⟦n:customer⟧', 11, teal)}`), 'paper', .4)}
    ${badge(440, 325, 'Stock updated', 1.7)}`,

  payment: () => `${setting('#eaf5f3')}${character(100, false, 'rest')}
    ${animate(paper(204, 88, 203, 248, 'RECEIPT', 'RCT-0310', `${tick(101, 99)}${text(18, 145, 'Paid in full', 20, teal, 800)}${text(18, 176, '⟦m:quo.total⟧', 22, ink, 800)}<path d="M18 195 H185" stroke="#dbe3e9" stroke-dasharray="3 4"/>${text(18, 218, 'INV-0412', 12, '#637088')}`), 'paper')}
    ${arrow(422, 210, 35)}
    ${animate(paper(475, 65, 276, 277, 'THE BOOKS', 'Posted automatically', `
      ${[['Sales', '⟦m:quo.subtotal⟧'], ['⟦t:label⟧', '⟦m:quo.tax⟧'], ['Customer owes', '⟦m:quo.zero⟧']].map(([label, value], i) => animate(`${text(18, 90 + i * 62, label, 11, '#637088')}${text(18, 113 + i * 62, value, 20, ink, 800)}${tick(245, 103 + i * 62)}`, 'reveal', .8 + i * .35)).join('')}`), 'paper', .4)}
    ${badge(320, 357, 'Everything agrees', 2)}`,
};
