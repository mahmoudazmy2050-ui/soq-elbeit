function bits(theme){
  const set = {
    green:['#2F6B4E','#4E9B3A','#9CCB6A'], clay:['#C4622F','#8E432A','#E39B5C'],
    navy:['#2D5288','#7FB2E8','#DDE9F8'], amber:['#C8933A','#E8C06A','#8C5A12'],
    olive:['#8E8B1E','#C9C64A','#5E6218'], teal:['#1F7178','#5FC0C0','#BFE8E8'],
    wine:['#8B2842','#C46A80','#F0C6D0'], rose:['#C0392B','#E0705E','#F5C0B8'],
    plum:['#6E2F77','#A96BB0','#E0C4E4'],
  }[theme]||['#2F6B4E','#4E9B3A','#9CCB6A'];
  const shapes = [
    `<path d="M0 20 Q14 0 30 18 Q16 34 0 20Z" fill="${set[1]}" opacity=".85"/>`,
    `<circle cx="10" cy="10" r="9" fill="${set[2]}" opacity=".8"/>`,
    `<path d="M4 2 Q18 8 12 26 Q2 22 4 2Z" fill="${set[0]}" opacity=".9"/>`,
    `<rect x="2" y="2" width="16" height="16" rx="5" fill="${set[2]}" opacity=".7" transform="rotate(18 10 10)"/>`,
    `<circle cx="9" cy="9" r="6" fill="${set[1]}" opacity=".9"/>`,
  ];
  const pos = [[8,26,1],[80,12,-1],[86,58,1],[6,64,-1],[52,4,1],[92,34,-1]];
  return pos.map((p,i)=>`<div class="bit" style="left:${p[0]}%;top:${p[1]}%;--r:${p[2]*14}deg;animation-delay:${i*.4}s;transform:scale(${0.7+(i%3)*0.25})"><svg width="34" height="34" viewBox="0 0 20 20">${shapes[i%shapes.length]}</svg></div>`).join('');
}
