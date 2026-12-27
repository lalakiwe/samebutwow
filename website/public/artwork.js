// Two palettes share the same vector drawing and camera.
function launchArt(ink) {
  const p = ink ? 'draft' : 'print';
  const url = name => 'url(#' + p + name + ')';
  const gradient = (name, ...colors) =>
    '<linearGradient x2="0.3" y2="1" id="' + p + name + '">' +
    colors.map((color,i) => '<stop offset="' + i/(colors.length-1) + '" stop-color="' + color + '"/>').join('') +
    '</linearGradient>';
  let seed = 77;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const stars = Array.from({length: 180}, (_, i) => {
    const x = random()*900, y = random()*620, r = random()*2+.4;
    if (i%13) return `<circle cx="${x}" cy="${y}" r="${r}" opacity="${random()*.6+.35}"/>`;
    return `<path transform="translate(${x} ${y}) scale(${r*.65})" d="M0 -12Q1 0 9 0Q1 0 0 12Q-1 0 -9 0Q-1 0 0 -12"/>`;
  }).join('');
  return `<svg viewBox="0 0 900 620" aria-hidden="true" class="${p}">
    <defs>
      ${gradient('sky','#141035','#34217b','#7953ed','#ffa471')}
      ${gradient('gold','#fff0a7','#ffab46','#ff5935')}
      ${gradient('pink','#ffbe9a','#ff736e','#ad3484')}
      ${gradient('steel','#fffaef','#ffece2','#c4bafa','#8c76df')}
      ${gradient('land','#ff916f','#993e98','#49228c')}
      <pattern id="${p}grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="#9685cb" opacity=".33"/></pattern>
      <pattern id="${p}shade" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7L7 0" stroke="#695b9e" opacity=".5"/></pattern>
      <clipPath id="${p}planet"><circle r="110"/></clipPath>
    </defs>
    <rect width="900" height="620" fill="${ink?'#eeeafd':url('sky')}"/>
    ${ink?`<rect width="900" height="620" fill="${url('grid')}"/>`:''}
    <g fill="${ink?'#736698':'#fff5da'}">${stars}</g>
    <g stroke="${ink?'#544379':'none'}" stroke-width="2.4" stroke-linejoin="round">
    <g transform="translate(205 196) rotate(-21)">
      <ellipse rx="188" ry="29" fill="none" stroke="${ink?'#786aa1':'#ffaa70'}" stroke-width="14"/>
      <circle r="110" fill="${ink?'#f7f5ff':url('pink')}"/>
      <g clip-path="url(#${p}planet)" fill="${ink?url('shade'):'#ffde88'}" opacity=".75">
        <path d="M-120 -77Q0 -40 120 -80L120 -36Q0 -10 -120 -45Z"/>
        <path d="M-120 46Q0 84 120 50L120 71Q0 115 -120 75Z"/>
        <path d="M-120 -20Q0 3 120 -20L120 -10Q0 12 -120 -10Z"/>
      </g>
      <path d="M-188 0A188 29 0 0 0 188 0" fill="none" stroke="${ink?'#786aa1':'#ffe6a1'}" stroke-width="14"/>
      <ellipse rx="213" ry="39" fill="none" stroke="${ink?'#786aa1':'#ffcc95'}" stroke-dasharray="170 12 4 10"/>
    </g>
    <g fill="none" stroke="${ink?'#736698':'#ffe9b0'}" stroke-linecap="round">
      <path d="M645 95L730 33M50 445L180 350M610 465L777 346M327 349L423 277M733 315L771 286M439 109L480 79" />
      <path d="M678 442L750 390M331 310L422 243M59 492L147 428" stroke-width="6"/>
    </g>
    <path d="M0 447L196 581L503 565L620 504L670 513L789 430L812 429L900 348V620H0Z" fill="${ink?'#f3f1ff':url('land')}"/>
    <path d="M526 620L783 486L827 481L900 428V620Z" fill="${ink?url('shade'):'#441982'}"/>
    <g transform="translate(535 305) rotate(-36)">
      <path d="M-90 -52Q-320 -80 -786 -23L-550 100Q-250 50 -90 50Z" fill="${ink?url('shade'):'#ff6d43'}"/>
      <path d="M-145 -37L-524 -42L-387 -21L-636 -6L-353 5L-486 33L-146 37Z" fill="${ink?'#eeeaff':'#ffbf47'}"/>
      <path d="M-157 -21L-363 0L-157 21Z" fill="#fffce8"/>
      <path d="M-80 -56Q-110 -154 -239 -143Q-189 -116 -171 -41L-81 -12Z" fill="${ink?'#e4defb':url('pink')}"/>
      <path d="M-80 56Q-110 154 -239 143Q-189 116 -171 41L-81 12Z" fill="${ink?'#e4defb':url('pink')}"/>
      <path d="M-113 -42L-182 -55L-182 55L-113 42Z" fill="${ink?url('shade'):'#35276b'}"/>
      <path d="M-158 -54Q29 -145 255 0Q29 145 -158 54Z" fill="${ink?'#fff':url('steel')}"/>
      <path d="M148 -55Q201 -35 255 0Q201 35 148 55Q163 0 148 -55Z" fill="${ink?url('shade'):url('pink')}"/>
      <path d="M-111 -73V73L-133 65V-65Z" fill="${ink?url('shade'):'#f75449'}"/>
      <circle cx="48" cy="0" r="58" fill="${ink?'#ddd5f9':url('gold')}"/>
      <circle cx="48" cy="0" r="44" fill="${ink?url('shade'):'#242058'}"/>
      <circle cx="36" cy="-13" r="15" fill="#fff" opacity=".92"/>
      <circle cx="63" cy="8" r="6" fill="#fff"/>
      <path d="M-44 0Q-151 -41 -258 0Q-151 41 -44 0Z" fill="${ink?'#e4defb':url('pink')}"/>
    </g>
    <path d="M0 480Q67 452 119 526Q203 475 239 594Q380 532 408 620H0Z" fill="${ink?'#f5f2ff':'#ffb076'}"/>
    <path d="M237 620Q312 568 390 591Q478 505 590 565Q628 471 749 532Q811 467 900 487V620Z" fill="${ink?'#eee8ff':'#241457'}"/>
    <path d="M542 620Q617 571 711 594Q747 552 807 562Q850 512 900 540V620Z" fill="${ink?url('shade'):'#160d39'}"/>
    </g>
  </svg>`;
}
