/* ---------- SVG pack art ---------- */
let GID = 0;
const fitT = (w)=>`textLength="${Math.max(10,w)}" lengthAdjust="spacingAndGlyphs"`;
function labelBlock(x,y,w,h,fs,txt,sub,ink,band){
  fs = Math.min(fs, Math.floor((w-14)/(0.56*Math.max(3,txt.length))));
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${band}" opacity=".97"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="none" stroke="#000" stroke-opacity=".07"/>
    <text x="${x+w/2}" y="${y+h*0.54}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${fs}" fill="${ink}" ${fitT(w-12)}>${txt}</text>
    ${sub?`<text x="${x+w/2}" y="${y+h*0.54+fs*0.78}" text-anchor="middle" font-family="Cairo,sans-serif" font-weight="700" font-size="${fs*0.42}" fill="${ink}" opacity=".72" ${fitT(w-26)}>${sub}</text>`:''}
  </g>`;
}
function art(p){
  const id = 'a'+(++GID);
  const c1=p.c1, c2=p.c2, c3=p.c3, ink=p.ink||'#fff';
  const defs = `<defs>
    <linearGradient id="${id}b" x1="0.15" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="${c1}"/><stop offset=".52" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
    </linearGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity=".34"/>
      <stop offset=".28" stop-color="#fff" stop-opacity=".10"/>
      <stop offset=".62" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".12"/>
    </linearGradient>
    <radialGradient id="${id}sh"><stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="110" cy="283" rx="72" ry="12" fill="url(#${id}sh)"/>`;
  let body='';
  switch(p.kind){
    case 'pouch':
      body = `
      <path d="M46 44 H174 L184 244 Q184 256 172 256 H48 Q36 256 36 244 Z" fill="url(#${id}b)"/>
      <path d="M46 44 H174 L184 244 Q184 256 172 256 H48 Q36 256 36 244 Z" fill="url(#${id}s)"/>
      <rect x="42" y="28" width="136" height="18" rx="4" fill="${c2}"/>
      <g opacity=".38" fill="#000">${[...Array(12)].map((_,i)=>`<rect x="${45+i*11.4}" y="28" width="2.6" height="18"/>`).join('')}</g>
      <rect x="42" y="240" width="136" height="16" rx="4" fill="${c2}" opacity=".9"/>
      <ellipse cx="82" cy="92" rx="24" ry="40" fill="#fff" opacity=".10"/>
      ${labelBlock(52,130,116,66,30,p.latin,(''),ink,c3)}
      <circle cx="110" cy="112" r="15" fill="${c3}" opacity=".9"/>`;
      break;
    case 'jar':
      body = `
      <rect x="64" y="26" width="92" height="26" rx="7" fill="${c2}"/>
      <rect x="64" y="26" width="92" height="8" rx="4" fill="#fff" opacity=".22"/>
      <rect x="56" y="50" width="108" height="206" rx="22" fill="url(#${id}b)"/>
      <rect x="56" y="50" width="108" height="206" rx="22" fill="url(#${id}s)" opacity=".8"/>
      <g opacity=".5" fill="${c1}">${[...Array(16)].map((_,i)=>`<circle cx="${72+(i%5)*16}" cy="${72+Math.floor(i/5)*20}" r="8"/>`).join('')}</g>
      <rect x="62" y="56" width="14" height="192" rx="7" fill="#fff" opacity=".26"/>
      ${labelBlock(60,106,100,72,27,p.latin,(''),ink,c3)}`;
      break;
    case 'bottle':
      body = `
      <rect x="97" y="16" width="26" height="20" rx="4" fill="${c2}"/>
      <rect x="97" y="16" width="26" height="6" rx="3" fill="#fff" opacity=".25"/>
      <rect x="100" y="35" width="20" height="7" rx="3.5" fill="#fff" opacity=".3"/>
      <path d="M100 40 h20 v16 c13 7 21 22 21 38 v138 q0 12 -12 12 h-38 q-12 0 -12 -12 V94 c0-16 8-31 21-38 z" fill="url(#${id}b)"/>
      <path d="M100 40 h20 v16 c13 7 21 22 21 38 v138 q0 12 -12 12 h-38 q-12 0 -12 -12 V94 c0-16 8-31 21-38 z" fill="url(#${id}s)"/>
      <rect x="82" y="62" width="11" height="180" rx="5.5" fill="#fff" opacity=".28"/>
      ${labelBlock(74,124,72,82,24,p.latin,(''),ink,c3)}`;
      break;
    case 'carton':
      body = `
      <path d="M58 58 L110 20 L162 58 L162 70 H58 Z" fill="${c2}"/>
      <path d="M110 20 L162 58 L162 70 L110 70 Z" fill="#000" opacity=".12"/>
      <path d="M58 62 H162 V246 Q162 258 150 258 H70 Q58 258 58 246 Z" fill="url(#${id}b)"/>
      <path d="M58 62 H162 V246 Q162 258 150 258 H70 Q58 258 58 246 Z" fill="url(#${id}s)"/>
      <rect x="64" y="70" width="11" height="184" rx="5.5" fill="#fff" opacity=".24"/>
      ${labelBlock(64,136,92,78,25,p.latin,(''),ink,c3)}
      <circle cx="110" cy="104" r="17" fill="${c3}" opacity=".92"/>`;
      break;
    case 'can':
      body = `
      <rect x="64" y="48" width="92" height="206" rx="10" fill="url(#${id}b)"/>
      <ellipse cx="110" cy="48" rx="46" ry="11" fill="#DDE3E6"/>
      <ellipse cx="110" cy="48" rx="34" ry="7" fill="#B7C1C5"/>
      <rect x="64" y="48" width="92" height="206" rx="10" fill="url(#${id}s)"/>
      ${labelBlock(64,118,92,68,27,p.latin,(''),ink,c3)}`;
      break;
    case 'box':
      body = `
      <path d="M42 76 L110 44 L178 76 L178 242 Q178 254 166 254 L54 254 Q42 254 42 242 Z" fill="url(#${id}b)"/>
      <path d="M42 76 L110 44 L178 76 L110 106 Z" fill="#fff" opacity=".18"/>
      <path d="M42 76 L110 106 L178 76 L178 242 Q178 254 166 254 L54 254 Q42 254 42 242 Z" fill="url(#${id}s)"/>
      <path d="M110 106 V254" stroke="#000" stroke-opacity=".07"/>
      ${labelBlock(54,138,112,72,30,p.latin,(''),ink,c3)}`;
      break;
    case 'sack':
      body = `
      <path d="M58 64 H162 L174 236 Q176 256 156 256 H64 Q44 256 46 236 Z" fill="url(#${id}b)"/>
      <path d="M58 64 H162 L174 236 Q176 256 156 256 H64 Q44 256 46 236 Z" fill="url(#${id}s)"/>
      <rect x="54" y="48" width="112" height="20" rx="6" fill="${c2}"/>
      <rect x="54" y="48" width="112" height="6" rx="3" fill="#fff" opacity=".2"/>
      ${labelBlock(56,136,108,70,27,p.latin,(''),ink,c3)}`;
      break;
    case 'jug':
      body = `
      <rect x="95" y="16" width="34" height="18" rx="4" fill="${c2}"/>
      <path d="M76 44 Q76 32 90 32 H134 Q148 32 148 44 V242 Q148 256 134 256 H90 Q76 256 76 242 Z" fill="url(#${id}b)"/>
      <path d="M148 72 Q176 72 176 104 V168 Q176 196 148 196" fill="none" stroke="${c2}" stroke-width="12" stroke-linecap="round"/>
      <path d="M76 44 Q76 32 90 32 H134 Q148 32 148 44 V242 Q148 256 134 256 H90 Q76 256 76 242 Z" fill="url(#${id}s)"/>
      <rect x="82" y="46" width="10" height="200" rx="5" fill="#fff" opacity=".26"/>
      ${labelBlock(82,130,60,68,21,p.latin,'',ink,c3)}`;
      break;
    case 'bar':
      body = `
      <rect x="56" y="52" width="108" height="208" rx="8" fill="url(#${id}b)"/>
      <rect x="56" y="52" width="108" height="208" rx="8" fill="url(#${id}s)"/>
      <g opacity=".3" fill="#000">${[...Array(9)].map((_,i)=>`<rect x="${58+i*12}" y="46" width="3" height="10"/>`).join('')}</g>
      <g opacity=".3" fill="#000">${[...Array(9)].map((_,i)=>`<rect x="${58+i*12}" y="256" width="3" height="10"/>`).join('')}</g>
      <path d="M56 96 H164" stroke="#fff" stroke-opacity=".22" stroke-width="2"/>
      ${labelBlock(62,134,96,70,28,p.latin,(''),ink,c3)}`;
      break;
    case 'bread':
      body = `
      <path d="M36 208 Q36 126 110 126 Q184 126 184 208 Q184 244 152 244 H68 Q36 244 36 208 Z" fill="url(#${id}b)"/>
      <path d="M36 208 Q36 126 110 126 Q184 126 184 208 Q184 244 152 244 H68 Q36 244 36 208 Z" fill="url(#${id}s)"/>
      <g stroke="${c2}" stroke-width="3.4" opacity=".5" fill="none" stroke-linecap="round">
        <path d="M70 186 Q88 158 108 180"/><path d="M100 206 Q118 178 140 200"/></g>
      ${labelBlock(54,220,112,34,19,p.latin,'',ink,c3)}`;
      break;
    case 'tomato':
      body = `
      <circle cx="110" cy="162" r="88" fill="url(#${id}b)"/>
      <circle cx="110" cy="162" r="88" fill="url(#${id}s)"/>
      <ellipse cx="80" cy="130" rx="26" ry="18" fill="#fff" opacity=".18" transform="rotate(-24 80 130)"/>
      <path d="M110 78 L92 50 L112 64 L124 40 L128 68 L154 54 L136 80 Z" fill="${c3}"/>
      <rect x="105" y="70" width="9" height="20" rx="4" fill="#3E7A2E"/>`;
      break;
    case 'banana':
      body = `
      <path d="M44 92 Q50 196 148 226 Q200 240 206 204 Q190 218 156 206 Q82 182 76 88 Q74 70 60 74 Q44 78 44 92 Z" fill="url(#${id}b)"/>
      <path d="M44 92 Q50 196 148 226 Q200 240 206 204 Q190 218 156 206 Q82 182 76 88 Q74 70 60 74 Q44 78 44 92 Z" fill="url(#${id}s)"/>
      <ellipse cx="64" cy="104" rx="7" ry="18" fill="${c3}" transform="rotate(-8 64 104)"/>`;
      break;
    case 'orange':
      body = `
      <circle cx="110" cy="168" r="86" fill="url(#${id}b)"/>
      <circle cx="110" cy="168" r="86" fill="url(#${id}s)"/>
      <ellipse cx="82" cy="138" rx="24" ry="16" fill="#fff" opacity=".2" transform="rotate(-26 82 138)"/>
      <path d="M110 84 Q118 56 150 50 Q142 82 114 90 Z" fill="${c3}"/>
      <rect x="106" y="76" width="8" height="16" rx="4" fill="#6B4A18"/>`;
      break;
  }
  return `<svg viewBox="0 0 220 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${p.name}">${defs}${body}</svg>`;
}
