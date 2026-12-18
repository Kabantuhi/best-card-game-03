// ARUS KARTU catalogue: 5 tide suits, 60 illustrated cards, 24 combos,
// 6 campaign keepers, 18 relics, 6 weathers, 4 modes. All original names/art.
export const SUITS = [
  { id:'SUAR',   name:'Suar Flare',   glyph:'▲', color:'#ff3b30', dark:'#8f130d', light:'#ffd9d4', beats:'KABUT',  motto:'burns the fog away' },
  { id:'OMBAK',  name:'Ombak Wave',   glyph:'≈', color:'#00b7c9', dark:'#045a66', light:'#d2f6fb', beats:'SUAR',   motto:'drowns every flare' },
  { id:'KARANG', name:'Karang Coral', glyph:'✿', color:'#ff7a1a', dark:'#8a3c00', light:'#ffe7d2', beats:'OMBAK',  motto:'breaks the wave' },
  { id:'BINTANG',name:'Bintang Star', glyph:'★', color:'#ffc400', dark:'#8a6a00', light:'#fff3c4', beats:'KARANG', motto:'outshines the reef' },
  { id:'KABUT',  name:'Kabut Fog',    glyph:'☁', color:'#9b6bff', dark:'#4a2a8f', light:'#e9e0ff', beats:'BINTANG',motto:'hides the stars' },
];
export const suitById = id => SUITS.find(s => s.id === id);

const NAMES = {
  SUAR:   ['Ember Keeper','Signal Torch','Crimson Lens','Beacon Warden','Flare Diver','Lantern Admiral','Spark Cartographer','Red Hour Bell','Oil Flame Sage','Mirror Sun','Last Match','Dawn Cannon'],
  OMBAK:  ['Tide Caller','Foam Runner','Deep Current','Salt Herald','Wave Shepherd','Undertow Thief','Breaker Giant','Moonpull','Harbour Surge','Glass Swell','Ninth Wave','Drowning Choir'],
  KARANG: ['Reef Gardener','Coral Knight','Spine Bloom','Anchor Garden','Pink Fortress','Crab Parliament','Living Breakwater','Thorn Anemone','Shell Archive','Reef Cartel','Garden of Knives','Old Reef King'],
  BINTANG:['Star Reader','Compass Saint','Meteor Fisher','North Lantern','Constellation Fox','Eclipse Broker','Comet Shepherd','Zenith Queen','Falling Atlas','Signal Constellation','Midnight Sextant','First Star'],
  KABUT:  ['Fog Smuggler','Grey Ferryman','Veil Mother','Silent Horn','Mist Archivist','Pale Lighthouse','Drifting Bell','Fog Cartographer','Ghost Harbour','Whiteout Prophet','Veiled Admiral','Fog That Remembers'],
};
const ABILITIES = [
  ['Pierce','pierces wards +2'],['Ward','blocks first hit'],
  ['Surge','+1 energy next'],['Mend','heal keeper 2'],
  ['Draw','draw a card'],['Echo','copies last combo'],
  ['Anchor','cannot be pushed'],['Spark','1 damage to foe'],
  ['Tide','+1 power in rain'],['Mirror','reflects 1 dmg'],
  ['Haste','strikes at once'],['Legacy','+2 when behind'],
];

// 60 cards: 5 suits x 12. Cost/power/guard derived from rank so the whole
// catalogue is real, playable data (not just printed numbers).
export const CARDS = [];
for (const suit of SUITS) {
  NAMES[suit.id].forEach((name, i) => {
    const rank = i + 1;
    const cost = Math.min(5, 1 + Math.floor(i / 3));
    CARDS.push({
      id: `${suit.id}-${rank}`, suit: suit.id, rank, name, cost,
      power: 1 + Math.floor(i * 0.85) + (i % 3 === 2 ? 1 : 0),
      guard: 2 + Math.floor(i * 0.7),
      ability: ABILITIES[i % ABILITIES.length][0],
      abilityText: ABILITIES[i % ABILITIES.length][1],
      art: i % 6, // six drawn poses per suit
    });
  });
}
export const cardById = id => CARDS.find(c => c.id === id);

export const COMBOS = [
  'Twin Tide','Triple Current','Rainbow Reef','Counter Wheel','Flare Chain','Fog Veil',
  'Star Alignment','Coral Wall','Wave Breaker','Beacon Trio','Five Suits','Perfect Read',
  'Storm Surge','Calm Before','Lighthouse Beam','Deep Anchor','Mirror Sea','Eclipse Turn',
  'Harbour Lights','Last Lantern','Tide Reversal','Crimson Hour','Silent Horn','Dawn Chorus',
];

export const WEATHERS = [
  { name:'Crimson Dawn',  suit:'SUAR',    text:'Suar cards +2 power' },
  { name:'Monsoon Rain',  suit:'OMBAK',   text:'Ombak cards +2 power' },
  { name:'Coral Bloom',   suit:'KARANG',  text:'Karang cards +2 power' },
  { name:'Clear Zenith',  suit:'BINTANG', text:'Bintang cards +2 power' },
  { name:'Thick Fog',     suit:'KABUT',   text:'Kabut cards +2 power' },
  { name:'Glass Calm',    suit:null,      text:'every card +1 guard' },
];

export const KEEPERS = [
  { name:'Nara the Net-Mender', title:'Keeper of the Shallows', life:36, skill:1, suit:'KARANG',  line:'My reef remembers every boat.' },
  { name:'Bima Fog-Ferryman',   title:'Keeper of the Crossing', life:42, skill:2, suit:'KABUT',   line:'Pay the fog, or walk home.' },
  { name:'Sinta Wave-Shepherd', title:'Keeper of the Breakers', life:48, skill:2, suit:'OMBAK',   line:'The ninth wave is mine.' },
  { name:'Raka Star-Reader',    title:'Keeper of the Zenith',   life:54, skill:3, suit:'BINTANG', line:'I read your hand in the stars.' },
  { name:'Dewi Crimson Lens',   title:'Keeper of the Red Hour', life:60, skill:3, suit:'SUAR',    line:'One flare. That is all you get.' },
  { name:'The Fog That Remembers', title:'Last Keeper',         life:68, skill:4, suit:'KABUT',   line:'I kept every light you lost.' },
];

export const RELICS = [
  { name:'Brass Sextant',   text:'+1 energy every turn',        fx:{energy:1} },
  { name:'Red Lens Shard',  text:'Suar cards +1 power',         fx:{suitPower:'SUAR'} },
  { name:'Tide Almanac',    text:'draw +1 card each turn',      fx:{draw:1} },
  { name:'Coral Heart',     text:'+8 keeper life',              fx:{life:8} },
  { name:'Fog Horn',        text:'Kabut cards +1 power',        fx:{suitPower:'KABUT'} },
  { name:'Wave Drum',       text:'Ombak cards +1 power',        fx:{suitPower:'OMBAK'} },
  { name:'Star Chart',      text:'Bintang cards +1 power',      fx:{suitPower:'BINTANG'} },
  { name:'Reef Crown',      text:'Karang cards +1 power',       fx:{suitPower:'KARANG'} },
  { name:'Keeper\u2019s Oil', text:'heal 2 every turn',         fx:{regen:2} },
  { name:'Mirror Sail',     text:'reflect 1 damage per hit',    fx:{reflect:1} },
  { name:'Deep Anchor',     text:'your cards +2 guard',         fx:{guard:2} },
  { name:'Storm Kettle',    text:'combo damage +1',             fx:{combo:1} },
  { name:'Harbour Bell',    text:'first card each turn free',   fx:{freeFirst:1} },
  { name:'Glass Buoy',      text:'+5 life, draw 1',             fx:{life:5,draw:1} },
  { name:'Crimson Flag',    text:'+1 power when behind',        fx:{behind:1} },
  { name:'Moonpull Rope',   text:'weather favours you +1',      fx:{weather:1} },
  { name:'Salt Archive',    text:'keep 1 extra card in hand',   fx:{hand:1} },
  { name:'Last Lantern',    text:'survive a fatal hit at 1',    fx:{lastStand:1} },
];

export const MODES = [
  { id:'campaign', name:'CAMPAIGN',    text:'6 keepers · draft relics' },
  { id:'quick',    name:'QUICK DUEL',  text:'one duel, full deck' },
  { id:'daily',    name:'DAILY TIDE',  text:'same seed for everyone' },
  { id:'collection',name:'COLLECTION', text:'all 60 cards' },
];
export const SCALE_LINE = '60 illustrated cards · 5 tide suits · 24 combos · 6 campaign keepers · 18 relics · 6 weathers · 4 modes';
