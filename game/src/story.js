// story.js — the written heart of Salt & Signal: items, hotspots with their
// examine lines, branching NPC dialogue, and the objective journal.
// Puzzle chain: clean Mama's lantern -> bun -> Pip's fuse; fountain token ->
// Sef's copper key -> signal tower (oil + lantern); ticket stub persuades
// Inspector Vale to return the crank. Harbour chain (v2): Yara's lost-
// property gloves -> pump-house steam valve -> drained sump -> iron points
// pin -> harbour points set -> green signal flag hung on No.9. Fuse + oil +
// wrench + crank + lantern + flag wake tram No.9, and the dawn lever
// chooses between two endings. Secret third arc (v3): Noor the bellfounder
// in her yard off the canal — promise to ring the dawn bell, fish its brass
// clapper from the quench trough with gloves, hang it, oil + wrench the
// seized floodgate wheel free, learn the floodgate song — and the lever
// gains a third choice: ring them home on the flood itself. A contextual
// hint system (X), a fast-travel map (N) and an achievements tracker (T)
// round out the night. Side chain (v4): Pip's lost tide-glass — ask Pip
// about it, fish it from the drained pump-house sump, polish the silt off
// with the dry rag, and let Yara read the crystals: the flood is easing,
// and the dawn run has weather on its side.

export const TITLE = 'Salt & Signal';
export const SUBTITLE = 'run the last tram out of drowning Brinewick';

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
  gloves:  { name: 'Oilskin gloves', color: '#d9a441',
    examine: "Thick yellow oilskin gloves from the harbour lost-property crate. For steam valves, hot pipes and other arguments with machinery." },
  pin:     { name: 'Iron points pin', color: '#9aa4a8',
    examine: "A heavy iron pin, silt still in its grooves. It locks the harbour points lever so No.9 rolls to the platform, not the harbour." },
  flag:    { name: 'Green signal flag', color: '#3d9a6e',
    examine: "Yara's green signal flag. Hung on No.9, it tells every signal-keeper on the line: points set, road clear, let her through." },
  clapper: { name: 'Brass bell clapper', color: '#c9862e',
    examine: "The dawn bell's iron heart, brass-sheathed and heavy as a promise. Noor cast it the year the tramway opened. It wants to sing again." },
  song:    { name: 'Floodgate song sheet', color: '#f0e2c0',
    examine: "Noor's floodgate song, in her own hand: 'Open slow, open true, river take the road for you.' Sing it at the lever and the water listens." },
  tideglass:{ name: "Pip's tide-glass", color: '#7fd4c9',
    examine: "A brass storm-glass Pip built from a tram lamp and stubbornness. Crystals climb the tube when the weather turns. Silt films the glass — a dry rag would clear it, and Yara reads these like other people read faces." },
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
    { id:'motor',   label:'Motor cabinet',       rect:[238,382,84,104],  walk:[300,556], verb:'Open' },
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
    { id:'toHarbour',label:'Harbour platform',   rect:[1216,380,64,180], walk:[1190,552],verb:'Go to' },
    { id:'toYard',   label:"Bellfounder's yard gate",rect:[548,228,184,122],walk:[640,552],verb:'Go to' },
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
  harbour: [
    { id:'yara',    label:'Yara the signal-keeper',rect:[268,318,104,192],walk:[410,552],verb:'Talk to' },
    { id:'pointsLever',label:'Points lever',     rect:[966,372,120,150],walk:[950,556],verb:'Pull' },
    { id:'signalDisc',label:'Signal disc',       rect:[1006,196,96,110], walk:[1020,552],verb:'Look at' },
    { id:'tideBoard',label:'Tide & departure board',rect:[470,210,240,140],walk:[590,548],verb:'Read' },
    { id:'lostProperty',label:'Lost-property crate',rect:[96,446,150,84],walk:[270,560],verb:'Search' },
    { id:'passengers',label:'Stranded harbour folk',rect:[700,340,220,150],walk:[800,556],verb:'Talk to' },
    { id:'trolley', label:'Luggage trolley',     rect:[560,440,190,86],  walk:[650,562], verb:'Look at' },
    { id:'mooredBoats',label:'Moored harbour boats',rect:[760,150,470,190],walk:[900,548],verb:'Look at' },
    { id:'toCanal2',label:'Back to canal steps', rect:[0,380,64,180],    walk:[90,552],  verb:'Go to' },
    { id:'toPump',  label:'Pump house door',     rect:[1216,360,64,200], walk:[1190,552],verb:'Go to' },
  ],
  pump: [
    { id:'valve',   label:'Steam valve',         rect:[806,300,150,150], walk:[860,556], verb:'Turn' },
    { id:'sump',    label:'Sump grate',          rect:[470,470,300,92],  walk:[620,568], verb:'Search' },
    { id:'boiler',  label:'Pump boiler',         rect:[96,250,300,250],  walk:[300,556], verb:'Look at' },
    { id:'gauge',   label:'Pressure gauge',      rect:[438,236,110,110], walk:[500,548], verb:'Read' },
    { id:'pipes',   label:'Overhead pipes',      rect:[420,120,620,110], walk:[720,548], verb:'Look at' },
    { id:'toolbox', label:'Pump-keeper toolbox', rect:[1006,448,170,82], walk:[1060,562],verb:'Search' },
    { id:'chalkboard',label:'Chalk diagram board',rect:[560,250,210,140],walk:[660,548],verb:'Read' },
    { id:'toHarbour2',label:'Back to the platform',rect:[0,380,64,180], walk:[90,552],  verb:'Go to' },
  ],
  yard: [
    { id:'noor',    label:'Noor the bellfounder',rect:[150,318,104,192], walk:[290,552], verb:'Talk to' },
    { id:'dawnBell',label:'The great dawn bell', rect:[742,196,248,252], walk:[866,556], verb:'Ring' },
    { id:'trough',  label:'Quench trough',       rect:[392,452,232,84],  walk:[508,566], verb:'Search' },
    { id:'floodgate',label:'Floodgate wheel',    rect:[1026,330,150,172],walk:[1040,556],verb:'Turn' },
    { id:'forge',   label:"Noor's forge",        rect:[56,296,252,184],  walk:[300,556], verb:'Look at' },
    { id:'moulds',  label:'Bell moulds & cores', rect:[330,330,196,118], walk:[428,550], verb:'Look at' },
    { id:'channel', label:'Floodgate channel',   rect:[1006,470,274,96], walk:[1100,568],verb:'Look at' },
    { id:'ropeCoil',label:'Bell-rope coil',      rect:[648,470,120,66],  walk:[700,564], verb:'Look at' },
    { id:'yardSign',label:'Foundry sign',        rect:[520,206,240,86],  walk:[640,548], verb:'Read' },
    { id:'toCanalYard',label:'Back to canal steps',rect:[0,380,64,180], walk:[90,552],  verb:'Go to' },
  ],
};

export const SCENE_NAMES = {
  market: 'Night Market Row',
  depot:  'Flooded Tram Depot',
  cart:   "Pip's Repair Cart",
  canal:  'Canal Steps & Ferry',
  tower:  'Signal Tower',
  tram:   'Inside Tram No.9',
  harbour:'Harbour Platform',
  pump:   'Pump House No.2',
  yard:   "Bellfounder's Yard",
};

// NPC positions per scene: kind, x, y (feet), facing.
export const NPCS = {
  market: [{ kind:'mama', x:225, y:512, facing:1 }],
  depot:  [{ kind:'vale', x:1005, y:530, facing:-1 }],
  cart:   [{ kind:'pip', x:935, y:530, facing:-1 }],
  canal:  [{ kind:'sef', x:815, y:512, facing:-1 }],
  tower:  [],
  tram:   [],
  harbour:[{ kind:'yara', x:320, y:520, facing:1 }],
  pump:   [],
  yard:   [{ kind:'noor', x:202, y:520, facing:1 }],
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
  { flag:'pointsSet',   text:'Set the harbour points: gloves, pump-house valve, iron pin.' },
  { flag:'tramReady',   text:'Wake No.9: fuse in, lever oiled, coupling wrenched, lantern and green flag hung, crank fitted.' },
  { flag:'tideglassRead', optional:true, text:'☆ Side promise: find Pip\u2019s lost tide-glass (drained sump), polish it with the dry rag, let Yara read the weather.' },
  { flag:'bellReady',   optional:true, text:'☆ Secret: wake the dawn bell in Noor\u2019s yard (canal gate) — clapper, floodgate, song. A third ending.' },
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
  pointsLever: "The harbour points lever. Thrown one way, No.9 rolls to the platform; the other, she takes a bath. Its locking pin is missing.",
  pointsDone: "Pin locked, lever thrown, signal disc green. The road into the harbour platform is set for No.9.",
  signalDisc: "A red signal disc: ROAD NOT SET. Yara will not wave a tram through on a hope and a prayer.",
  discGreen: "The disc has turned green. Somewhere down the line, every signal-keeper can see it: road clear.",
  tideBoard: "'TIDE 05:40 — PLATFORM FLOODS. No 9 DAWN RUN: CHARTERED.' Underneath, in pencil: 'please hurry — everyone'.",
  lostProperty: "Umbrellas, one boot, a wedding hat, and — on top — thick yellow oilskin gloves. Somebody's loss, your gain.",
  lostDone: "One boot, a wedding hat, three umbrellas. The gloves are yours; the hat remains unclaimed and faintly hopeful.",
  passengers: "Harbour folk with suitcases and thermoses, watching the water climb the platform legs. Inspector Vale's mother knits, unbothered, like a queen.",
  trolley: "A luggage trolley stacked with cases, a birdcage, and a trombone. The whole harbour, packed and waiting for one tram.",
  mooredBoats: "Fishing boats knocking at their moorings, masts swaying, lanterns doubled in the black harbour water.",
  valve: "A steam valve wheel the size of a cartwheel, hissing at the edges. Bare hands would come away cooked. Gloves, conductor. Gloves.",
  valveDone: "The valve sits turned and quiet, steam sighing out over the roof. Below, the sump gurgles itself empty.",
  sump: "An iron grate over the pump sump, black water swirling below. Something heavy glints down there, out of reach.",
  sumpDrained: "The sump is drained to wet stone and silt — and there, in the mud, a heavy iron points pin. Yara's missing pin!",
  sumpDone: "Wet stone, silt, and one heroic snail. The points pin is in your pocket now.",
  sumpGlass: "Wet stone, silt, a heroic snail — and something brass and glassy glinting in the mud where the pin lay. Pip loses things in the strangest places…",
  boiler: "The pump boiler, riveted and rumbling, firebox glowing like a small captive sunset. It keeps the platform merely flooded, not drowned.",
  gauge: "The pressure gauge needle trembles at 'ENOUGH'. Under it, chalk: 'if needle passes RED, run, then write report'.",
  pipes: "Overhead pipes, lagged in sacking, ticking and sighing as steam shoulders its way to the harbour pumps.",
  toolbox: "Wrenches too big for trams, a mallet named Diplomacy, and a sandwich of unknown age. You take none of them. Especially the sandwich.",
  chalkboard: "A chalk diagram: VALVE → SUMP → PIN → POINTS, with an arrow to a drawing of a tram and the words 'she comes home this way'.",
  dawnBell: "The great dawn bell, taller than you, green-gold with age. It has rung every flood dawn for forty years — but tonight it hangs silent. Its clapper is missing.",
  bellHung: "Clapper hung, rope true. The dawn bell waits like a held breath. Ring it at the lever, conductor, and Brinewick will answer.",
  trough: "The quench trough, steaming where hot bronze kissed cold water. Something heavy and brass-sheathed glints at the bottom — too hot and deep for bare hands.",
  troughDone: "Just steam, black water and one very relieved frog. The clapper is yours.",
  floodgate: "The floodgate wheel, rusted fast. Open the gate and the canal spills into the old flood channel, lifting the water off the tramway. It wants oil, then a wrench — in that order.",
  floodgateOiled: "Oil darkens the rust. The wheel still will not turn by hand — it wants the heavy wrench now.",
  floodgateFree: "The wheel turns sweet and true. One good heave at dawn and the floodgate opens: the river takes the road, and No.9 rides it home.",
  forge: "Noor's forge: coals breathing orange, crucibles, tongs, and forty years of bells in every size. The heat smells of copper and rain.",
  moulds: "Bell moulds and clay cores, each labelled in Noor's hand: 'HARBOUR — 9', 'MARKET', 'FOR WREN, WHEN SHE'S READY'. You pretend not to see that last one.",
  channel: "The flood channel, stone-lined and waiting, running from the gate under the yard to the harbour. Dry tonight. It remembers being a river.",
  channelOpen: "Water shoulders through the open gate, foaming down the channel toward the harbour. The tramway stones are already rising out of the flood.",
  ropeCoil: "A coil of bell-rope, tarred and spliced, thick as your wrist. Noor replaces it every spring, flood or no flood. Standards.",
  yardSign: "'NOOR & DAUGHTER — BELLS CAST, BELLS MENDED, BELLS RUNG.' Underneath, fresh chalk: 'dawn bell silent — ask inside'.",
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
    if (flags.tideglassRead) return {
      lines: [
        ['pip', "Yara read my tide-glass? Crystals falling, flood easing — see, conductor, science. Well. Science and a bit of showing off. Keep her. She likes you."],
        ['wren', "The glass or Yara?"],
        ['pip', "Yes."],
      ],
      choices: [{ id:'bye', text:'"Thanks, Pip. For everything."' }] };
    if (has('tideglass')) return {
      lines: [
        ['pip', flags.tideglassClean
          ? "My tide-glass! And polished! Look at those crystals settle — take her to Yara on the harbour platform, she reads weather like a newspaper."
          : "My tide-glass! You fished her out of the sump! She's filthy, mind — polish the silt off with that dry rag of yours, then let Yara read her."],
      ],
      choices: [{ id:'bye', text:'"Yara reads the weather. Got it."' }] };
    return {
      lines: [
        ['pip', flags.tramReady
          ? "She's alive! Hear that hum? That's my coil singing. I accept payment in buns and glory."
          : "Fuse in the cabinet, oil on the lever, wrench on the coupling, crank in the socket. You've got this, conductor."],
      ],
      choices: [
        ...(flags.tideglassAsked ? [] : [{ id:'pipGlass', text:'"You look like a man who has lost something."' }]),
        { id:'bye', text:'"Thanks, Pip."' },
      ] };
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
  if (npc === 'yara') {
    // The green flag comes first: never let the tide-glass block it.
    if (has('tideglass') && flags.tideglassClean && !flags.tideglassRead &&
        !(flags.pointsSet && !flags.flagGot)) return {
      lines: [
        ['yara', "Wait. Is that Pip's tide-glass? Polished, too. Hold her up to the light, conductor — gently, she's shy."],
        ['wren', "The crystals are sinking down the tube. Is that good or bad?"],
        ['yara', "Sinking crystals, easing flood. The storm is letting go, Wren. By dawn the water drops a hand's breadth — enough for No.9's wheels, enough for my people. You just read the weather better than the harbourmaster."],
      ],
      choices: [{ id:'yaraGlass', text:'"Then dawn is ours, Yara."' }] };
    if (has('tideglass') && !flags.tideglassClean && !flags.tideglassRead &&
        !(flags.pointsSet && !flags.flagGot)) return {
      lines: [
        ['yara', "Pip's tide-glass! I'd know that brass anywhere. But she's filmed with sump silt — polish her with something dry, conductor, then bring her back and I'll read you the dawn."],
      ],
      choices: [{ id:'bye', text:'"Polish, then prophecy. On it."' }] };
    if (!flags.yaraMet) return {
      lines: [
        ['yara', "Conductor! Mind the puddle, it's deeper than your ambitions. I'm Yara — signals, points, and this whole drowning platform are mine."],
        ['wren', "Then you're who I need. No.9 is coming at dawn, Yara. Charter, crank, the lot."],
        ['yara', "Is she now? Then hear this: the harbour points are set for the boat siding, and the locking pin is gone — washed into the pump-house sump."],
        ['wren', "So even if she runs, she can't reach the platform."],
        ['yara', "Not safely. Drain that sump — steam valve in the pump house, mind, it bites bare hands; there's gloves in my lost-property crate — fish out the pin, and lock my lever. Then I'll give you the green flag myself."],
      ],
      choices: [
        { id:'yaraPoints', text:'"Walk me through it once more."' },
        { id:'yaraFolk', text:'"Who are all these people waiting?"' },
        { id:'bye', text:'"Gloves, valve, pin, points. On it."' },
      ]};
    if (!flags.pointsSet && !has('pin')) return {
      lines: [
        ['yara', flags.sumpDrained
          ? "Hear that? The sump's drained — I can tell by the gurgle. The pin's in the silt, conductor. Fish it out and lock my lever."
          : "Gloves from the crate, valve in the pump house, pin from the drained sump. In that order, unless you enjoy steam burns."],
      ],
      choices: [
        { id:'yaraPoints', text:'"Remind me of the order?"' },
        { id:'bye', text:'"Working on it, Yara."' },
      ]};
    if (!flags.pointsSet && has('pin')) return {
      lines: [
        ['yara', "That's my pin! Silt and all. Now lock the points lever with it — big lever, red disc, you can't miss it. Throw it toward the platform."],
        ['wren', "And then the green flag?"],
        ['yara', "Then the green flag, conductor. Earned, not given."],
      ],
      choices: [{ id:'bye', text:'"One locked lever, coming up."' }] };
    if (flags.pointsSet && !flags.flagGot) return {
      lines: [
        ['yara', "Green disc! Road set, pin locked, platform saved. Wren, you beautiful conductor — take my green signal flag."],
        ['wren', "Hang it on No.9, yes? So every signal-keeper knows the road is clear."],
        ['yara', "Exactly. Then wake that tram and bring my people home. Inspector Vale's mother has knitted half a scarf waiting."],
      ],
      choices: [{ id:'yaraFlag', text:'Take the green signal flag.' }] };
    return {
      lines: [
        ['yara', flags.tramReady
          ? "I can hear her humming from the depot! Flag high, lantern lit, points green. Ring that dawn bell, conductor — we're ready."
          : "Points are green and the flag is yours. Now the tram herself: fuse, oil, wrench, lantern, crank. Go wake her."],
      ],
      choices: [
        { id:'yaraFolk', text:'"How are your people holding up?"' },
        { id:'bye', text:'"See you at dawn, Yara."' },
      ]};
  }
  if (npc === 'noor') {
    if (!flags.noorMet) return {
      lines: [
        ['noor', "Mind the sparks, conductor. Noor, bellfounder. Every bell in Brinewick came out of this yard — including that silent giant behind you."],
        ['wren', "The dawn bell. Grandmother rang it every flood dawn. Why is it quiet tonight, of all nights?"],
        ['noor', "Because its clapper snapped its strap and dropped in my quench trough, that's why. And the floodgate wheel's rusted fast, so I can't lift the water off your tramway either."],
        ['wren', "If the bell rang and the gate opened, No.9 wouldn't fight the flood — she'd ride it. The whole line would hear her coming."],
        ['noor', "Now you think like a founder. Gloves for the trough — it's near boiling. Oil and a wrench for the gate wheel, in that order. Do both, promise me you'll ring her at dawn, and I'll teach you the floodgate song."],
      ],
      choices: [
        { id:'noorPromise', text:'"I promise. At dawn, I ring the bell and open the gate."' },
        { id:'noorBell', text:'"Tell me about the dawn bell."' },
        { id:'noorFlood', text:'"How does the floodgate help a tram?"' },
        { id:'bye', text:'"Let me think, Noor."' },
      ]};
    if (!flags.bellPromise) return {
      lines: [
        ['noor', "Back again, conductor. The bell's still silent, the gate's still rusted, and dawn is still coming. Promise me you'll ring her, and I'll teach you the song that opens water."],
      ],
      choices: [
        { id:'noorPromise', text:'"I promise. At dawn, I ring the bell and open the gate."' },
        { id:'noorBell', text:'"Tell me about the dawn bell."' },
        { id:'bye', text:'"Not yet, Noor."' },
      ]};
    if (!flags.bellReady) return {
      lines: [
        ['noor', !flags.clapperTaken
          ? "Gloves on, conductor, and fish my clapper out of the quench trough. Then hang it in the bell. And oil that gate wheel before you wrench it — order matters, in bells and in life."
          : !flags.bellHung
            ? "That's my clapper! Hang it in the great bell, conductor — up the frame steps, mind the rope. Then the gate wheel: oil first, wrench second."
            : !flags.floodgateFree
              ? "Hear that? The bell has its heart back. Now the floodgate wheel — oil, then wrench — and the river does the rest."
              : "Bell hung, gate free. Come here, conductor. Time you learned the song."],
      ],
      choices: [
        { id:'noorFlood', text:'"Remind me how the gate helps?"' },
        { id:'bye', text:'"Working on it, Noor."' },
      ]};
    return {
      lines: [
        ['noor', flags.tramReady
          ? "Bell ready, gate ready, tram awake, song in your pocket. Pull that DAWN lever and sing, conductor — I'll hear you from here, and so will every soul in Brinewick."
          : "The bell and gate are ready when you are. Now wake your tram — fuse, oil, wrench, lantern, flag, crank — and the dawn is yours to ring."],
      ],
      choices: [
        { id:'noorBell', text:'"One more time — the bell\u2019s story?"' },
        { id:'bye', text:'"See you at dawn, Noor."' },
      ]};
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
  yaraPoints: [
    ['yara', "One: oilskin gloves, lost-property crate, just there. Two: pump house, east door — turn the steam valve and the sump drains. Three: pin out of the silt. Four: lock my points lever. Simple as signalling."],
    ['wren', "Gloves, valve, pin, points. Got it."],
  ],
  yaraFolk: [
    ['yara', "Night-shift dockers, Mama Ilo's sister, a trombonist, and Inspector Vale's mother — knitting like the flood owes her money. The tide takes this platform at dawn, Wren. Your tram is their road home."],
  ],
  noorBell: [
    ['noor', "Cast her the year the tramway opened, from harbour bronze and market bells melted together. Your grandmother was first to ring her. She said a bell is just a promise you can hear."],
    ['wren', "Then tonight we keep the promise."],
  ],
  noorFlood: [
    ['noor', "Open the gate and the canal spills down the old flood channel to the harbour. Water drops off the tramway, No.9 rides the current instead of fighting it — and the bell tells every signal-keeper she's coming."],
  ],
};

// Achievements tracker (T): each unlocks the moment its flag first holds.
// `visitedAll` and the endings are checked by the engine specially.
export const ACHIEVEMENTS = [
  { id:'firstSteps', flag:'sawMotor',    title:'First Steps',        desc:'Find out why tram No.9 will not start.' },
  { id:'goldenLight',flag:'lanternClean',title:'Golden Light',       desc:"Clean Mama Ilo's sooty stall lantern." },
  { id:'bunRun',     flag:'fuseGot',     title:'The Bun Run',        desc:'Trade a spiced bun for Pip\u2019s fuse coil.' },
  { id:'keyToCity',  flag:'keyGot',      title:'Key to the Tower',   desc:'Earn Old Sef\u2019s copper key.' },
  { id:'paperTrail', flag:'crankGot',    title:'Paper Trail',        desc:'Persuade Inspector Vale with the charter stub.' },
  { id:'pointsGreen',flag:'pointsSet',   title:'Points Green',       desc:'Lock the harbour points for Yara.' },
  { id:'tramAwake',  flag:'tramReady',   title:'Tram Awake',         desc:'Wake No.9: fuse, oil, wrench, lantern, flag, crank.' },
  { id:'bellPromise',flag:'bellPromise', title:'A Promise You Can Hear', desc:'Promise Noor you will ring the dawn bell.' },
  { id:'bellHeart',  flag:'bellHung',    title:'Heart of the Bell',  desc:'Hang the brass clapper in the great dawn bell.' },
  { id:'gateFree',   flag:'floodgateFree',title:'River, Take the Road',desc:'Oil and wrench the floodgate wheel free.' },
  { id:'songLearned',flag:'bellReady',   title:'The Floodgate Song', desc:'Learn Noor\u2019s song — a third ending is open.' },
  { id:'explorer',   flag:'visitedAll',  title:'Every Corner of Brinewick', desc:'Visit all nine places in one night.' },
  { id:'dawnEnding', flag:'endedDawn',   title:'The Dawn Bell',      desc:'Drive No.9 through the flood at dawn.' },
  { id:'ferryEnding',flag:'endedFerry',  title:'The Ferryman\u2019s Price', desc:'Keep the rules and take Sef\u2019s ferry home.' },
  { id:'floodEnding',flag:'endedFlood',  title:'Ring Them Home',     desc:'Secret ending: bell, floodgate and song together.' },
  { id:'weatherReader',flag:'tideglassRead',title:'Read the Weather', desc:'Find Pip\u2019s tide-glass, polish it, let Yara read the dawn.' },
];

// Contextual hints (X): a nudge first, the exact step if asked again.
// Returns { key, vague, specific } for the current state of the night.
export function hintFor(flags, has) {
  const f = flags;
  const hint = (key, vague, specific) => ({ key, vague, specific });
  if (!f.sawMotor) return hint('motor',
    'Start where the trouble is: the tram herself.',
    'Go through the depot arch in the market and click the motor cabinet beside tram No.9.');
  if (!f.bunGot && !has('rag')) return hint('rag',
    'Mama Ilo needs something dry, and the market is full of laundry.',
    'Click the laundry line in the market to take the dry rag, then use it on Mama\u2019s sooty stall lantern.');
  if (!f.bunGot) return hint('bun',
    'You have the dry rag. Something sooty is waiting for it.',
    'Use the dry rag on Mama\u2019s stall lantern (or click the lantern) to earn the spiced bun.');
  if (!f.fuseGot) return hint('fuse',
    'A warm bun is currency at the repair cart.',
    'Take the bun west to Pip\u2019s repair cart and talk to Pip — he trades the fuse coil and wrench for it.');
  if (!f.keyGot && !has('token')) return hint('token',
    'Old Sef collects crossings. The market fountain glints for a reason.',
    'Search the market fountain for the brass ferry token, then take it east to Old Sef at the canal steps.');
  if (!f.keyGot) return hint('key',
    'Sef is waiting at the canal, and you hold what he wants.',
    'Talk to Old Sef at the canal steps and trade the token for the copper key.');
  if (!f.towerLoot) return hint('tower',
    'The copper key opens somewhere tall, in the depot.',
    'Unlock the signal tower door in the depot (right side), climb up, and search the tower cabinet for oil and the signal lantern.');
  if (!f.stubGot) return hint('stub',
    'Vale wants paper. Paper hides where passengers sit.',
    'Climb inside tram No.9 in the depot and search the bench seats for the charter ticket stub.');
  if (!f.crankGot) return hint('crank',
    'You hold proof with a harbourmaster\u2019s seal. Show the man with the clipboard.',
    'Talk to Inspector Vale in the depot with the charter stub in your pocket — he returns the crank.');
  if (!f.pointsSet && !has('gloves') && !f.glovesTaken) return hint('gloves',
    'Yara on the harbour platform knows why No.9 can\u2019t reach her people. Steam bites bare hands.',
    'Go canal → harbour platform, talk to Yara, and take the oilskin gloves from the lost-property crate.');
  if (!f.pointsSet && !f.sumpDrained) return hint('valve',
    'Gloves, valve, pin, points — Yara\u2019s order. The pump house is east of the platform.',
    'Enter Pump House No.2 from the harbour platform and turn the steam valve (gloves on) to drain the sump.');
  if (!f.pointsSet && !has('pin')) return hint('pin',
    'The sump is drained. Something iron waits in the silt.',
    'Search the sump grate in the pump house to take the iron points pin.');
  if (!f.pointsSet) return hint('points',
    'Pin in pocket, lever on the platform, disc still red.',
    'Use the iron points pin on Yara\u2019s points lever on the harbour platform, then talk to Yara for the green flag.');
  if (!f.flagGot) return hint('flag',
    'The disc is green. Yara owes you something green of her own.',
    'Talk to Yara on the harbour platform to receive the green signal flag.');
  if (!f.tramReady) {
    const missing = [];
    if (!f.fuseIn) missing.push('fuse coil in the motor cabinet (depot)');
    if (!f.couplingTight) missing.push('oil then wrench on the coupling (motor cabinet)');
    if (!f.lanternHung) missing.push('signal lantern hung on No.9 (depot)');
    if (!f.flagHung) missing.push('green flag hung on No.9 (depot)');
    if (!f.crankIn) missing.push('crank fitted in the driver\u2019s cab (inside No.9)');
    if (!f.leverOiled) missing.push('DAWN lever oiled (signal tower)');
    return hint('wake',
      'No.9 is nearly awake. The journal (J) lists what remains.',
      'Still to do: ' + missing.join('; ') + '.');
  }
  if (f.bellReady && !f.tideglassRead) return hint('tideglass',
    'Pip lost something brass in the pump-house sump, and Yara reads weather the way you read a timetable.',
    'Side promise: search the drained sump in Pump House No.2 for Pip\u2019s tide-glass, polish it with the dry rag (click rag, then the glass), and show it to Yara on the harbour platform.');
  if (!f.bellReady) return hint('secret',
    'No.9 is awake — but a bell in the bellfounder\u2019s yard (canal gate) still hangs silent. A third ending sleeps there.',
    'Secret arc: promise Noor in the yard, fish the clapper from the quench trough with gloves, hang it in the bell, oil + wrench the floodgate wheel, learn her song — then pull the DAWN lever.');
  return hint('lever',
    'Everything is ready: tram, bell, gate, song. One lever decides.',
    'Climb the signal tower in the depot and pull the DAWN lever — three choices await you now.');
}
