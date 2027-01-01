const gameSections=['Strategy','Party & Card Games','Action & RPG','Simulation','Puzzles','Other Games']
const gameGenres=new Map([
 ['ridgefront','Strategy'],['age_of_war','Strategy'],['nizam','Strategy'],
 ['sg_games','Party & Card Games'],['PropHunt','Party & Card Games'],['duelmasters','Party & Card Games'],
 ['mmorpg','Action & RPG'],['swirl-and-weigh','Simulation']
])
function gameGenre(r){
 if(gameGenres.has(r.name))return gameGenres.get(r.name)
 const text=[r.name,r.description,...(r.topics||[])].join(' ').replace(/[-_]/g,' ')
 if(/shooter|action|platformer|rpg|arcade|bullet hell/i.test(text))return 'Action & RPG'
 if(/party|card game|tabletop|board game|trivia/i.test(text))return 'Party & Card Games'
 if(/strategy|tactics|tower defense|turn based/i.test(text))return 'Strategy'
 if(/simulat|tycoon|management/i.test(text))return 'Simulation'
 if(/puzzle|word game|logic game/i.test(text))return 'Puzzles'
 return 'Other Games'
}

// Original 42px project marks, shared between the directory and game cards.
const gameMarks=new Map([
 ['ridgefront',['#d8f1e7','<path fill="#166c63" d="M3 33 14 15l5 8 6-8 14 18Z"/><path fill="#74b993" d="m3 33 11-18 3 5-7 13zm11 0 11-18 4 6-8 12Z"/><path stroke="#17465c" stroke-width="2" d="M25 18V5"/><path fill="#e6503e" d="M26 5h11l-3 4 3 4H26Z"/><path fill="#fff" d="m21 22 4-7 5 8-5-3Z"/>']],
 ['age_of_war',['#ffead4','<path fill="#9e3f29" d="M6 10h4v4h3v-4h4v10h8V10h4v4h3v-4h4v24H6Z"/><path fill="#d66533" d="M9 18h6v16H9zm18 0h6v16h-6z"/><path fill="#6a3141" d="M17 34v-6a4 4 0 0 1 8 0v6Zm-7-13h3v5h-3zm19 0h3v5h-3z"/><path fill="#f39f29" d="M21 17q-6-3-1-9l1 3 2-6q6 9-2 12"/>']],
 ['nizam',['#f0e4ff','<path fill="#63389c" d="m5 12 9 7 7-12 7 12 9-7-4 17H9Z"/><path fill="#9363cc" d="M9 29 5 12l10 12 6-17v22Z"/><path fill="#e6a123" d="M9 31h24v4H9zm8-9 4-5 4 5-4 5Z"/><g fill="#febc31"><circle cx="6" cy="12" r="2.4"/><circle cx="21" cy="7" r="2.4"/><circle cx="36" cy="12" r="2.4"/></g>']],
 ['sg_games',['#ffe5e0','<g transform="rotate(-12 21 21)"><rect x="8" y="10" width="26" height="26" rx="6" fill="#a52940"/><rect x="8" y="6" width="26" height="26" rx="6" fill="#ec4947"/><g fill="#fff9ec"><circle cx="15" cy="13" r="2.4"/><circle cx="27" cy="13" r="2.4"/><circle cx="21" cy="19" r="2.4"/><circle cx="15" cy="25" r="2.4"/><circle cx="27" cy="25" r="2.4"/></g></g>']],
 ['duelmasters',['#e3eaff','<rect x="7" y="8" width="19" height="26" rx="3" transform="rotate(-14 16 21)" fill="#7496ed"/><g transform="rotate(12 25 21)"><rect x="15" y="7" width="20" height="28" rx="3" stroke="white" stroke-width="1.5" fill="#283c8c"/><path fill="#ffd354" d="m26 10-8 13h6l-1 9 9-14h-6Z"/></g>']],
 ['PropHunt',['#e9efcd','<path fill="#576630" d="m5 14 16-8 16 8v15l-16 8-16-8Z"/><path fill="#c9994f" d="m5 14 16-8 16 8-16 8Z"/><path fill="#9c6236" d="m5 14 16 8v15L5 29Z"/><path fill="#75472d" d="M21 22v15l16-8V14Z"/><path stroke="#ffdc91" stroke-width="3" d="m13 10 16 8v6"/><g fill="#fff"><ellipse cx="11" cy="23" rx="2.4" ry="3.5"/><ellipse cx="17" cy="26" rx="2.4" ry="3.5"/></g><path stroke="#232334" stroke-width="2.4" d="M12 22v3m6 0v3"/>']],
 ['mmorpg',['#dceefc','<path fill="#2461a0" d="M12 25 29 6h7v8L17 31Z"/><path fill="#65bce7" d="M13 26 30 8h4L16 29Z"/><path stroke="#523a61" stroke-width="5" d="m16 26-9 9"/><path stroke="#ed9929" stroke-width="5" d="m9 20 13 13"/><path fill="#ffc946" d="m10 5 2 5 5 2-5 2-2 5-2-5-5-2 5-2Zm21 19 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z"/>']],
 ['swirl-and-weigh',['#ffe1f1','<path fill="#bd4883" d="M8 22q-1-5 5-7-2-4 5-6l3-5q10 3 8 10 7 2 5 8Z"/><path fill="#ff95bf" d="M9 21q0-4 10-5t9-5q5 6-7 8l-5 2Zm5-7q-1-3 5-5l2-5q11 7-7 10Z"/><path fill="#278491" d="M9 22h24l-4 14H13Z"/><path stroke="#165669" stroke-width="3" d="M7 23h28"/><path fill="#fff6df" d="M21 33q-8-5-3-7 2-1 3 2 1-3 3-2 5 2-3 7"/>']]
])
function gameIcon(name){
 let mark=gameMarks.get(name)
 if(!mark){
  // Derive a local pixel emblem for new games without embedding private names.
  let seed=17
  for(const c of name)seed=(seed*31+c.charCodeAt(0))>>>0
  const hue=seed%360
  let pixels=''
  for(let i=0;i<15;i++)if(seed&(1<<i)){
   const x=i%3,y=Math.floor(i/3)
   for(const col of new Set([x,4-x]))pixels+='<rect x="'+(6+col*6)+'" y="'+(6+y*6)+'" width="6" height="6"/>'
  }
  mark=['hsl('+hue+' 72% 92%)','<g fill="hsl('+hue+' 60% 36%)">'+pixels+'<circle cx="21" cy="21" r="4"/></g>']
 }
 return '<svg viewBox="0 0 42 42" aria-hidden="true"><rect width="42" height="42" rx="9" fill="'+mark[0]+'"/>'+mark[1]+'</svg>'
}
