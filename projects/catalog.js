// Only public projects get curated labels. Private entries are classified in memory.
const groups={
 AMD:{
 wordle:['Daily Word Guess','Solve the daily word puzzle.'],
 tetris:['ATSsemble','A falling blocks puzzle.'],
 amd_buildapc:['AMD Chip Challenge','Pick PC parts and test the build on an AI mission.'],
 amd_personality:['Which AMD Are You?','Find your silicon personality.'],
 amd_robotics:['AI Rover Challenge','Sense, think and move with an AMD rover.'],
 amd_trainatinyai:['Train a Tiny AI','Teach an AI to recognize your drawings.']},
 Games:{
 ridgefront:['Ridgefront','Capture outposts in a 2D strategy game.'],
 age_of_war:['Age of War: Echoes','Chronicles of Ascension'],
 nizam:['Nizam','War of the Five Crowns'],
 'swirl-and-weigh':['Swirl & Weigh','Run a frozen yogurt shop.'],
 sg_games:['SG Games','Party games for the kopitiam table.'],
 duelmasters:['Duel Masters','A hotseat card game.'],
 mmorpg:['2D RPG Adventure','A browser RPG with bullet dodging.'],
 PropHunt:['Prop Hunt','A hide-and-seek game in Java.']},
 Stories:{
 set_point:['Set Point','A choice-driven visual novel set in Seoul in 2058.'],
 return_to_me:['Return to Me','Follow Aleem from school to working life in Singapore.'],
 visual_novel:['Crosswinds in Sapa','A branching visual novel about affection and trust.']},
 Quizzes:{
 potionality:['If You Were a Potion','Discover your dominant brew across eight forces.'],
 classility:['Classility','Find your RPG class with a personality test.']},
 Personal:{
 'seaboiii.github.io':['Aleem Siddique','Personal portfolio and engineering work.','https://seaboiii.github.io/']},
 Tools:{trip_planner:['Trip Planner','Plan a trip from your phone.']},
 Hardware:{
 ArduinoCar:['Arduino Car','An Arduino vehicle project.'],
 MDP_Arduino:['MDP Arduino','Microcontroller code for the 2020 project.'],
 'mdp-maze-exploration-traversal':['Maze Exploration','Robot navigation algorithms for NTU CZ3004.'],
 FYP:['Final Year Project','Arduino programming in C++.'],
 'CE3003-Microcontroller':['CE3003 Microcontroller','Microcontroller coursework.']},
 Coursework:{
 'CE-CZ1003-Mini-Project':['CZ1003 Mini Project','A team project built with Python and Pygame.'],
 'CE-CZ1007-Data-Structure-Codes':['Data Structures','CZ1007 exercises in C.'],
 'CE-CZ2002-OODP-Moblima':['MOBLIMA','Object-oriented design in Java for CZ2002.'],
 'CE-CZ4055-CPS':['CZ4055 CPS','Coursework in Jupyter Notebook.']}
}
const catalog=new Map(Object.entries(groups).flatMap(([genre,entries])=>Object.entries(entries).map(([key,[title,desc,site]])=>[key,{genre,title,desc,site}])))
function category(r){
 const name=r.name.toLowerCase()
 const text=(name+' '+(r.topics||[]).join(' ')+' '+(r.description||'')).replace(/[_-]/g,' ')
 if(/^amd(?:\b|_)/i.test(name)||r.topics?.includes('amd'))return 'AMD'
 if(/visual novel|interactive fiction|storytelling|narrative game/i.test(text))return 'Stories'
 if(/quiz|personality test/i.test(text))return 'Quizzes'
 if(/game|shooter|arcade|puzzle|rpg|platformer|unity|godot/i.test(text))return 'Games'
 if(/arduino|robot|microcontroller|esp32|raspberry pi/i.test(text))return 'Hardware'
 if(/^(?:ce|cz|sc)\d{4}|coursework|university|school project/i.test(text))return 'Coursework'
 if(/wedding|portfolio|anniversary|birthday|proposal/i.test(text))return 'Personal'
 if(/app|chatbot|tool|api|convert|planner|bot\b|dashboard|extension|automation|data science|recognition/i.test(text))return 'Tools'
 return 'Other'
}
const motifs={
 AMD:['#da4030','01111111/00011111/00000111/00010111/00110011/01111001/11111100/00000000'],
 Games:['#4b50d7','0011111100/0111111110/1110111111/1100011011/1110111101/1111111111/1100000011/1100000011'],
 Stories:['#b24ca1','000000000/011101110/111111111/101111101/111111111/101111101/111111111/000010000'],
 Quizzes:['#a153cf','00111100/01100110/00000110/00011100/00011000/00000000/00011000/00011000'],
 Personal:['#d54165','000000000/011101110/111111111/111111111/011111110/001111100/000111000/000010000'],
 Tools:['#007d9a','00001101/00001101/00001111/00011110/00111000/01110000/11100000/11000000'],
 Hardware:['#008564','001010100/011111110/110000011/010111010/110111011/010111010/110000011/011111110/001010100'],
 Coursework:['#af630e','00111110/01100011/01100011/11111111/10000001/10111101/10000001/11111111'],
 Other:['#446389','11110000/11111111/10000001/11111111/11111111/11111111/11111111/11111111']
}
function icon(genre,name){
 if(name==='tetris')return '<svg viewBox="0 0 42 42" aria-hidden="true"><rect width="42" height="42" rx="9" fill="#eae8ff"/><path fill="#6242d2" d="M7 7h8v8H7zM7 17h8v8H7zM7 27h8v8H7zM17 27h8v8h-8z"/><path fill="#ec6852" d="M17 17h8v8h-8zM27 17h8v8h-8zM27 27h8v8h-8z"/><path fill="#efa627" d="M17 7h8v8h-8zM27 7h8v8h-8z"/></svg>'
 if(name==='wordle')return '<svg viewBox="0 0 42 42" aria-hidden="true"><rect width="42" height="42" rx="9" fill="#daf2e8"/><rect x="5" y="9" width="23" height="25" rx="3" fill="#20825e"/><path d="M11 28l5-13h1l5 13m-9-5h7" fill="none" stroke="white" stroke-width="3" stroke-linejoin="round"/><rect x="30" y="9" width="8" height="11" rx="2" fill="#e2a62a"/><rect x="30" y="23" width="8" height="11" rx="2" fill="#548079"/></svg>'
 const [ink,bitmap]=motifs[genre],rows=bitmap.split('/')
 const path=rows.map((row,y)=>[...row].map((v,x)=>v==='1'?'M'+x+' '+y+'h1v1h-1z':'').join('')).join('')
 return '<svg viewBox="0 0 14 14" aria-hidden="true"><rect width="14" height="14" rx="3" fill="'+ink+'" opacity=".11"/><path transform="translate('+(14-rows[0].length)/2+' '+(14-rows.length)/2+')" fill="'+ink+'" d="'+path+'"/></svg>'
}
