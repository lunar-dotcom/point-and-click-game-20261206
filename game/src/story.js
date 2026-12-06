// story.js — the written heart of Salt & Signal: items, hotspots with their
// examine lines, branching NPC dialogue, and the objective journal.
// Puzzle chain: clean Mama's lantern -> bun -> Pip's fuse; fountain token ->
// Sef's copper key -> signal tower (oil + lantern); ticket stub persuades
// Inspector Vale to return the crank; fuse + oil + wrench + crank + lantern
// wake tram No.9, and the dawn lever chooses between two endings.

export const TITLE = 'Salt & Signal';
export const SUBTITLE = 'The Last Tram of Brinewick';

export const ITEMS = {
  whistle: { name: "Conductor's whistle", color: '#e8b64c',
    examine: "Brass, dented, loud enough to wake the harbour. Grandmother swore it could call a tram home through fog." },
  notebook:{ name: 'Pocket notebook', color: '#4d8a94',
    examine: "Your journal. Every objective, every promise. Press J and the whole night is written down." },
  rag:     { name: 'Dry rag', color: '#f6ecd4',
    examine: "The only dry cloth in Brinewick tonight, cream with a red stripe. Somebody's best tea towel. Sorry, somebody." },
  bun:     { name: 'Spiced bun', color: '#d98a4a',
    examine: "Warm, glossy, smelling of cinnamon and pepper. Mama Ilo's buns have ended arguments and started romances." },
  token:   { name: 'Brass ferry token', color: '#e8b64c',
    examine: "A ferry token stamped with a gull. Old Sef collects these the way other men collect debts." },
  fuse:    { name: 'Fuse coil', color: '#b87333',
    examine: "Copper wound tight as a secret, ceramic caps at both ends. Pip's best work — tram No.9's missing heartbeat." },
  wrench:  { name: 'Heavy wrench', color: '#c8ccd2',
    examine: "Heavy enough to argue with rust. Pip lends it to people who feed him, which is fair." },
  key:     { name: 'Copper key', color: '#c97e4a',
    examine: "Green at the edges, fished from the canal. It opens the signal tower, Sef says, and possibly a soup tin." },
  oil:     { name: 'Oil can', color: '#7a9a3d',
    examine: "Signal oil, thin and golden. For seized levers and stubborn machinery of every kind." },
  lantern: { name: 'Signal lantern', color: '#ffd98a',
    examine: "A proper tram signal lantern. Hung on No.9's nose, it tells the flooded dark: we are coming through." },
  stub:    { name: 'Charter ticket stub', color: '#f6ecd4',
    examine: "'CHARTER — No 9 · DAWN — flood evacuees, harbour side.' Signed by the harbourmaster herself. This is proof." },
  crank:   { name: 'Tram crank', color: '#e8b64c',
    examine: "The starting crank of tram No.9, confiscated by Inspector Vale and now — legally, triumphantly — yours again." },
};

// Hotspot: id, label, rect [x,y,w,h], walkTo [x,y], verb shown in the cursor.
export const HOTSPOTS = {
  market: [
    { id:'mama',    label:'Mama Ilo',            rect:[178,300,96,190],  walk:[300,540], verb:'Talk to' },
    { id:'pots',    label:'Steaming noodle pots',rect:[96,340,260,100],  walk:[250,545], verb:'Look at' },
    { id:'sooty',   label:"Mama's stall lantern",rect:[362,318,62,84],   walk:[400,540], verb:'Look at' },
    { id:'laundry', label:'Laundry line',        rect:[470,228,390,84],  walk:[640,540], verb:'Look at' },
    { id:'fountain',label:'Fountain',            rect:[522,420,236,116], walk:[640,562], verb:'Search' },
    { id:'spices',  label:'Spice sacks',         rect:[880,380,320,104], walk:[1000,545], verb:'Smell' },
    { id:'toDepot', label:'Tram depot arch',     rect:[576,318,128,154], walk:[640,540], verb:'Go to' },
    { id:'toCart',  label:'Repair cart lane',    rect:[0,380,64,180],    walk:[90,545],  verb:'Go to' },
    { id:'toCanal', label:'Canal steps',         rect:[1216,380,64,180], walk:[1190,545],verb:'Go to' },
  ],
  depot: [
    { id:'tram',    label:'Tram No.9',           rect:[330,262,600,220], walk:[620,556], verb:'Look at' },
    { id:'motor',   label:'Open motor cabinet',  rect:[238,382,84,104],  walk:[300,556], verb:'Open' },
    { id:'board',   label:'Departure board',     rect:[64,196,196,128],  walk:[190,540], verb:'Read' },
    { id:'vale',    label:'Inspector Vale',      rect:[950,360,110,170], walk:[930,552], verb:'Talk to' },
    { id:'towerDoor',label:'Signal tower door',  rect:[1086,330,104,152],walk:[1100,552],verb:'Open' },
    { id:'crates',  label:'Depot crates',        rect:[86,486,150,84],   walk:[200,562], verb:'Search' },
    { id:'toMarket',label:'Back to the market',  rect:[0,400,56,160],    walk:[86,552],  verb:'Go to' },
  ],
  cart: [
    { id:'pip',     label:'Pip the mechanic',    rect:[880,360,110,170], walk:[860,552], verb:'Talk to' },
    { id:'bench',   label:"Pip's workbench",     rect:[356,396,468,70],  walk:[590,556], verb:'Look at' },
    { id:'tools',   label:'Pegboard of tools',   rect:[392,344,190,80],  walk:[480,548], verb:'Look at' },
    { id:'jars',    label:'Shelves of jars',     rect:[606,330,188,104], walk:[700,548], verb:'Look at' },
    { id:'cat',     label:'Sleeping cat',        rect:[104,446,110,60],  walk:[210,552], verb:'Pet' },
    { id:'toMarket2',label:'Back to the market', rect:[1216,400,64,160], walk:[1190,552],verb:'Go to' },
  ],
  canal: [
    { id:'sef',     label:'Old Sef the ferryman',rect:[760,330,110,180], walk:[740,552], verb:'Talk to' },
    { id:'ferry',   label:"Sef's ferry boat",    rect:[640,420,340,120], walk:[810,562], verb:'Look at' },
    { id:'bell',    label:'Ferry bell',          rect:[440,322,92,96],   walk:[500,548], verb:'Ring' },
    { id:'steps',   label:'Flooded steps',       rect:[120,452,430,110], walk:[330,560], verb:'Look at' },
    { id:'toMarket3',label:'Back to the market', rect:[0,380,64,180],    walk:[90,552],  verb:'Go to' },
  ],
  tower: [
    { id:'levers',  label:'Signal levers',       rect:[84,330,230,168],  walk:[240,556], verb:'Pull' },
    { id:'chart',   label:'Night route chart',   rect:[992,196,216,168], walk:[1080,548],verb:'Read' },
    { id:'cabinet', label:'Tower cabinet',       rect:[1004,340,196,160],walk:[1090,556],verb:'Search' },
    { id:'window',  label:'Tower window',        rect:[420,150,440,300], walk:[640,556], verb:'Look out' },
    { id:'toDepot2',label:'Stairs down',         rect:[0,420,60,150],    walk:[92,556],  verb:'Go to' },
  ],
  tram: [
    { id:'seats',   label:'Bench seats',         rect:[60,384,520,80],   walk:[320,556], verb:'Search' },
    { id:'routemap',label:'Route map',           rect:[496,118,288,74],  walk:[640,548], verb:'Read' },
    { id:'cab',     label:"Driver's cab",        rect:[1100,250,150,250],walk:[1070,556],verb:'Look at' },
    { id:'straps',  label:'Hanging straps',      rect:[130,90,1050,110], walk:[640,556], verb:'Look at' },
    { id:'umbrella',label:'Lost umbrella',       rect:[420,492,200,56],  walk:[520,562], verb:'Look at' },
    { id:'toDepot3',label:'Step down to depot',  rect:[0,420,60,150],    walk:[92,556],  verb:'Go to' },
  ],
};

export const SCENE_NAMES = {
  market: 'Night Market Row',
  depot:  'Flooded Tram Depot',
  cart:   "Pip's Repair Cart",
  canal:  'Canal Steps & Ferry',
  tower:  'Signal Tower',
  tram:   'Inside Tram No.9',
};

// NPC positions per scene: kind, x, y (feet), facing.
export const NPCS = {
  market: [{ kind:'mama', x:225, y:512, facing:1 }],
  depot:  [{ kind:'vale', x:1005, y:530, facing:-1 }],
  cart:   [{ kind:'pip', x:935, y:530, facing:-1 }],
  canal:  [{ kind:'sef', x:815, y:512, facing:-1 }],
  tower:  [],
  tram:   [],
};

// The journal: ordered objectives, each with the flag that completes it.
export const OBJECTIVES = [
  { flag:'sawMotor',    text:'Find out why tram No.9 will not start (depot, motor cabinet).' },
  { flag:'bunGot',      text:"Help Mama Ilo at the market — her stall lantern is sooty." },
  { flag:'fuseGot',     text:'Trade with Pip at the repair cart for a fuse coil.' },
  { flag:'keyGot',      text:'Get the copper key from Old Sef at the canal steps.' },
  { flag:'towerLoot',   text:'Open the signal tower: fetch oil and the signal lantern.' },
  { flag:'stubGot',     text:'Search inside tram No.9 for proof the dawn run is chartered.' },
  { flag:'crankGot',    text:'Persuade Inspector Vale to return the starting crank.' },
  { flag:'tramReady',   text:'Wake No.9: fuse in, lever oiled, coupling wrenched, lantern hung, crank fitted.' },
  { flag:'ended',       text:'Pull the DAWN signal lever — and choose how the night ends.' },
];

export const EXAMINE = {
  pots: "Three pots: broth, noodles, and the pepper oil that makes grown ferrymen weep with joy.",
  sooty: "Mama's stall lantern, furred with soot. It glows like a tired firefly. A dry cloth would save it.",
  sootyClean: "The lantern burns clear and gold now. Mama's stall looks like the warm heart of the whole market.",
  laundry: "Shirts, sheets and one heroic pair of long johns, all soaked — except one dry rag at the end of the line.",
  laundryDone: "The line sags with wet laundry. The dry rag is yours now; the long johns remain at large.",
  fountain: "The market fountain, doing its best in a flood. Something brass glints under the water…",
  fountainDone: "Just coins too small to matter and one very smug goldfish. The token is yours.",
  spices: "Pepper, cinnamon, smoked salt, dried chillies. One deep breath and your eyes water in four languages.",
  tram: "Tram No.9, red as a postbox, patient as a horse. Her windows are dark. She is waiting for someone to believe in her.",
  tramLit: "No.9 hums with light, passengers silhouetted in gold. She looks less like a machine and more like a promise.",
  motor: "The motor cabinet hangs open. The fuse slot is empty — a clean rectangular absence where her heartbeat should be.",
  motorFuse: "The new fuse coil sits snug and green-lit. Somewhere deep in No.9, something remembers how to hum.",
  board: "'No 9 MARKET–HARBOUR — CANCELLED?' Somebody chalked that question mark like a threat.",
  boardLit: "'No 9 MARKET–HARBOUR — READY · DAWN BELL.' The chalk squeaks with pride.",
  crates: "Oil tins (empty), spare bells (three), and a crate labelled 'DO NOT SHAKE — BEES?' You do not shake it.",
  bench: "Pip's workbench: gears, springs, a teapot used as a parts tray, and genius in every direction.",
  tools: "Wrenches, pliers, a hammer named Justice, and a spoon Pip swears is a precision instrument.",
  jars: "Jars of screws, buttons, clock springs and one labelled 'mystery — do not open on Tuesdays'.",
  cat: "The cart cat, asleep on the gears. One ear rotates toward you like a tiny radar. Permission to pet: granted, briefly.",
  ferry: "Sef's ferry, broad and steady, lantern lit. She has carried wedding parties, coffins and one escaped piano.",
  bell: "The ferry bell. Ring it and Sef appears — though tonight he is already here, watching you ring it.",
  steps: "The canal steps vanish into black water. Fish are probably using the lower ones as a staircase. Show-offs.",
  levers: "Three levers: STOP, DAWN, GO. The DAWN lever is seized stiff — it wants oil before it will move for anyone.",
  leversOiled: "The DAWN lever moves smooth as a sigh now. Pull it when No.9 is ready, and the whole line wakes.",
  chart: "The night route: MARKET — DEPOT — CANAL — HARBOUR. Somebody pencilled a heart over the harbour stop.",
  cabinet: "Tower stores: signal oil, a spare lantern, logbooks going back forty years, and biscuits of similar age.",
  window: "Brinewick drowned in lamplight: market, canal, harbour, and the thin bright line of the tramway between them.",
  seats: "Red cushions, worn smooth by ten thousand journeys. Somebody left a charter ticket stub on the seat…",
  seatsDone: "Just cushions and crumbs now. The stub is safe in your pocket, where evidence belongs.",
  routemap: "MARKET — DEPOT — CANAL — HARBOUR. Four stops between the flood and home.",
  cab: "The driver's cab: brake lever, bell cord, and an empty crank socket, round and accusing.",
  cabCrank: "The crank sits in its socket like it never left. One good turn and No.9 remembers everything.",
  straps: "Leather straps for standing passengers. In a moving tram they sway like a slow forest.",
  umbrella: "A green umbrella, lost property. Inside the handle: 'If found, keep dry. — E.' You leave it for E.",
};

// Dialogue trees. Each returns { lines: [[who, text], ...], choices: [...] }
// depending on flags; choice actions are handled by the engine by id.
export function dialogueFor(npc, flags, has) {
  if (npc === 'mama') {
    if (!flags.bunGot && !flags.lanternClean) return {
      lines: [
        ['mama', "Wren! Look at you, soaked to the soul. Sit, eat — no, wait. First tell me why the depot board says CANCELLED."],
        ['wren', "No.9 won't start, Mama. Fuse gone, crank confiscated, and Inspector Vale polishing his clipboard like a weapon."],
        ['mama', "That tram carries my sister home from the harbour shift. And half the market with her. You fix her, you hear?"],
        ['wren', "I'm trying. What about you — your lantern's nearly out."],
        ['mama', "Soot, child. Thick as felt. My cloths are all wet through. Find me something dry to wipe it, and I'll feed whoever helps you."],
      ],
      choices: [
        { id:'mamaAsk', text:'"Who could help me fix a tram?"' },
        { id:'mamaVale', text:'"What do you know about Inspector Vale?"' },
        { id:'bye', text:'"Leave it with me, Mama."' },
      ]};
    if (flags.lanternClean && !flags.bunGot) return {
      lines: [
        ['mama', "Look at that light! Gold, Wren, pure gold. Here — a spiced bun, still warm. Pip at the repair cart would trade his own shadow for one."],
        ['wren', "Then Pip and I are about to do business. Thank you, Mama."],
      ], choices: [{ id:'bye', text:'"Back soon — with a running tram."' }] };
    return {
      lines: [
        ['mama', flags.tramReady
          ? "I can hear No.9 humming from here! Go on, conductor. Ring that bell and bring my sister home."
          : "The lantern shines, the broth sings, and you, child, still have a tram to wake. Pip, Sef, the tower — go, go."],
      ],
      choices: [
        { id:'mamaAsk', text:'"Remind me who can help?"' },
        { id:'bye', text:'"On my way."' },
      ]};
  }
  if (npc === 'pip') {
    if (!flags.fuseGot && !has('bun')) return {
      lines: [
        ['pip', "Mind the gears! Oh — Wren. Heard about No.9. Fuse coil's blown, right? I can wind you a new one."],
        ['wren', "You already have. I can see it glowing on your bench."],
        ['pip', "That's my masterpiece. Copper, ceramic, tuned by ear. It's not free, though. I'm a professional."],
        ['wren', "Name your price, professional."],
        ['pip', "One of Mama Ilo's spiced buns. Warm. The pepper kind. I've been smelling them all night and I'm only human. Mostly."],
      ],
      choices: [
        { id:'pipWrench', text:'"And a wrench? The coupling will need one."' },
        { id:'pipCat', text:'"Your cat is asleep on the gears."' },
        { id:'bye', text:'"One bun, coming up."' },
      ]};
    if (!flags.fuseGot && has('bun')) return {
      lines: [
        ['pip', "Is that — oh. Ohh. Cinnamon. Pepper. Still warm. Wren, you beautiful conductor."],
        ['wren', "Fuse coil first, then you may fall in love with the bun."],
        ['pip', "Deal. And take the heavy wrench too — you'll need it on the coupling. Bring it back or don't, I'm rich now."],
      ],
      choices: [{ id:'pipTrade', text:'Hand over the bun, take the fuse and wrench.' }] };
    return {
      lines: [
        ['pip', flags.tramReady
          ? "She's alive! Hear that hum? That's my coil singing. I accept payment in buns and glory."
          : "Fuse in the cabinet, oil on the lever, wrench on the coupling, crank in the socket. You've got this, conductor."],
      ],
      choices: [{ id:'bye', text:'"Thanks, Pip."' }] };
  }
  if (npc === 'sef') {
    if (!flags.keyGot && !has('token')) return {
      lines: [
        ['sef', "Evening, conductor. Ferry's running if the tram isn't. Though by the look of you, you're fixing that."],
        ['wren', "I need into the signal tower, Sef. Oil, a lantern, the DAWN lever. The door's locked."],
        ['sef', "Aye. Fished its copper key out of the canal this morning, I did. Finders keepers — unless a brass ferry token changes my mind."],
        ['wren', "You collect those tokens like treasure."],
        ['sef', "Every token's a crossing, girl. Every crossing's a story. Bring me one from the market fountain and the key is yours."],
      ],
      choices: [
        { id:'sefFlood', text:'"How bad is the flood, really?"' },
        { id:'bye', text:'"One token. Hold that key."' },
      ]};
    if (!flags.keyGot && has('token')) return {
      lines: [
        ['sef', "Well now. A gull-stamped token, fountain-fresh. You keep your word, conductor."],
        ['wren', "And you keep yours, ferryman. The key?"],
        ['sef', "Here. Mind the tower stairs, and oil that DAWN lever before you pull — she bites the impatient."],
      ],
      choices: [{ id:'sefTrade', text:'Trade the token for the copper key.' }] };
    return {
      lines: [
        ['sef', flags.tramReady
          ? "No.9 lit like a festival barge. I'll race you to the harbour, conductor. Loser rings the bell."
          : "Tower's open to you now. Oil, lantern, lever. And Wren — whatever Vale says, that tram is chartered. Check her seats."],
      ],
      choices: [{ id:'bye', text:'"See you at the harbour, Sef."' }] };
  }
  if (npc === 'vale') {
    if (!flags.crankGot && !has('stub')) return {
      lines: [
        ['vale', "Apprentice Wren. The night route is suspended. Floodwater, a blown fuse, and — let me check — no starting crank."],
        ['wren', "Because you confiscated the crank, Inspector."],
        ['vale', "Regulation 9.4: an unfit tram does not move. I am not your enemy, Wren. I am a man with a clipboard and a duty."],
        ['wren', "People are stranded at the harbour. The tide comes in at dawn."],
        ['vale', "Then show me this run is authorised — a charter, a signature, anything — and Regulation 9.4 will… reconsider."],
      ],
      choices: [
        { id:'valeAsk', text:'"What would convince you?"' },
        { id:'valeWhistle', text:'Blow the conductor\u2019s whistle at him.' },
        { id:'bye', text:'"I\u2019ll find your proof, Inspector."' },
      ]};
    if (!flags.crankGot && has('stub')) return {
      lines: [
        ['wren', "Inspector. Read this. Charter stub, No.9, dawn run, flood evacuees — signed by the harbourmaster."],
        ['vale', "…Harbourmaster's seal. Regulation 12.1: a chartered evacuation run overrides a suspension. I… stand corrected."],
        ['wren', "The crank, then?"],
        ['vale', "Here. And Wren — for the record — I hope she runs. My mother is on that harbour platform."],
      ],
      choices: [{ id:'valeTrade', text:'Take the crank. Nod, conductor to inspector.' }] };
    return {
      lines: [
        ['vale', flags.tramReady
          ? "Everything by the book, conductor. Fuse, oil, lantern, charter. I shall pretend I planned it this way."
          : "The crank is yours, the charter is real. Now the machinery must agree with the paperwork."],
      ],
      choices: [{ id:'bye', text:'"Thank you, Inspector."' }] };
  }
  return { lines: [], choices: [{ id:'bye', text:'Leave.' }] };
}

// Follow-up exchanges for dialogue choices that stay in conversation.
export const FOLLOWUPS = {
  mamaAsk: [
    ['mama', "Pip at the repair cart for anything mechanical. Old Sef at the canal knows every lock in Brinewick. And Vale — Vale knows only rules, poor lamb."],
    ['wren', "Pip, Sef, and a rulebook. Got it."],
  ],
  mamaVale: [
    ['mama', "Vale? He confiscated the crank, but he's not cruel. Show him paper with a seal on it and he'll fold like a napkin."],
  ],
  pipWrench: [
    ['pip', "The heavy wrench? Feed me first and it's yours. Them's the rules of the cart."],
  ],
  pipCat: [
    ['pip', "That's Biscuit. She supervises. The gears are warm and she is management."],
  ],
  sefFlood: [
    ['sef', "Worst in forty years, and rising. By dawn the market's a lake and the harbour folk are cut off — unless a certain tram runs."],
  ],
  valeAsk: [
    ['vale', "A charter stub. A harbourmaster's signature. Paper, Wren. The city runs on paper, even underwater."],
    ['wren', "Then I'll check No.9's seats. Paper hides where people sit."],
  ],
  valeWhistle: [
    ['vale', "…Regulation 3.2 does not cover being whistled at. I shall note it under 'spirit'."],
  ],
};
