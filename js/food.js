// What every fish eats. Our own 16 have a menu each. For a fish found in the search, its family decides what it can
// really eat, and the species decides which of those are on its own menu. The first food is its special one.
export const OWN = {
  clown: ['copepod', 'algae', 'isopod'], tang: ['redalgae', 'algae', 'copepod'], yellow: ['algae', 'redalgae'], gold: ['weed', 'flea', 'worm'], betta: ['mosquito', 'flea', 'worm'], neon: ['flea', 'mosquito', 'fly'],
  angel: ['fly', 'minnow', 'worm'], puffer: ['snail', 'crab', 'clam', 'urchin'], seahorse: ['shrimp', 'amphipod', 'copepod'], lion: ['minnow', 'shrimp', 'crab'], gramma: ['isopod', 'copepod', 'krill'], discus: ['worm', 'algae', 'weed'],
  koi: ['crayfish', 'weed', 'snail', 'worm'], angler: ['crab', 'minnow', 'shrimp'], whale: ['krill', 'copepod', 'sardine'], mandarin: ['amphipod', 'copepod', 'bristle'],
};
// A food with ! is so much its main one that it is always the special food.
// From the most exact group to the widest. The first line that fits is used.
const TABLE = [
  ['Molidae', '!jelly squid krill star'], ['Mobula Rhincodontidae Cetorhinidae Megachasmidae', '!krill copepod shrimp sardine'], ['Polyodontidae', 'flea copepod krill'],
  ['Syngnathidae', 'shrimp copepod amphipod krill flea'], ['Acanthuridae Scarinae Siganidae Kyphosidae Girellidae', 'algae redalgae kelp weed'], ['Loricariidae Gyrinocheilidae', 'algae weed worm flea'], ['Mugilidae', 'algae worm copepod amphipod'],
  ['Labroides', 'isopod copepod amphipod'], ['Ctenopharyngodon Hypophthalmichthys', 'weed algae flea'], ['Pomacentridae', 'copepod algae shrimp amphipod redalgae'], ['Chaetodontidae', 'coral worm bristle shrimp algae'], ['Pomacanthidae', 'sponge algae redalgae coral shrimp'],
  ['Diodontidae Tetraodontidae', 'snail crab clam mussel urchin coral star'], ['Balistidae', 'urchin crab snail clam star shrimp'], ['Ostraciidae Monacanthidae', 'sponge algae bristle shrimp star'], ['Anarhichadidae', 'urchin crab mussel snail star'], ['Heterodontidae', 'urchin crab snail star mussel'], ['Sparidae', 'mussel clam crab snail shrimp urchin'],
  ['Myliobatidae Rhinopteridae', 'clam mussel snail crab octopus'], ['Batoidea', 'clam crab shrimp worm bristle snail minnow'], ['Ginglymostomatidae Orectolobiformes Scyliorhinidae Triakidae', 'crab shrimp squid octopus minnow lobster'], ['Sphyrnidae', 'squid sardine crab octopus herring cuttle lobster'], ['Lamnidae', 'herring sardine squid cuttle'], ['Hexanchiformes Squaliformes', 'squid herring octopus cuttle shrimp'], ['Selachii', 'sardine squid octopus crab herring cuttle'], ['Holocephali', 'clam crab urchin star snail bristle'],
  ['Clupeiformes Atheriniformes Exocoetidae', 'copepod krill shrimp amphipod'], ['Salmonidae', 'fly minnow shrimp mosquito grasshopper beetle amphipod'], ['Poeciliidae', 'mosquito algae flea worm'], ['Cyprinodontiformes', 'mosquito flea fly worm algae'], ['Toxotidae', 'fly grasshopper beetle mosquito'],
  ['Serrasalmidae', 'minnow worm crayfish weed beetle'], ['Characiformes', 'flea mosquito fly minnow beetle'], ['Gymnotiformes', 'minnow shrimp worm crayfish frog'], ['Osteoglossiformes', 'beetle minnow frog grasshopper dragonfly shrimp'], ['Channidae', 'frog minnow crayfish beetle worm'], ['Anabantiformes', 'mosquito flea worm fly algae'], ['Cichlidae', 'algae weed worm flea minnow snail shrimp'],
  ['Danionidae', 'flea mosquito fly worm'], ['Cobitoidei Cobitidae Botiidae Nemacheilidae', 'snail worm mosquito flea'], ['Cypriniformes', 'worm weed flea snail mosquito algae beetle'], ['Ariidae', 'crab shrimp worm minnow clam'], ['Siluriformes', 'minnow crayfish worm frog snail beetle'], ['Esocidae', 'minnow frog crayfish dragonfly'], ['Centrarchidae', 'crayfish minnow dragonfly frog grasshopper beetle'], ['Percidae', 'minnow worm crayfish amphipod dragonfly'],
  ['Anguillidae', 'worm crayfish minnow snail frog'], ['Muraenidae', 'octopus crab minnow shrimp squid'], ['Anguilliformes', 'shrimp crab minnow octopus bristle'], ['Scombridae Istiophoridae Xiphiidae Coryphaenidae', 'squid sardine herring minnow cuttle krill'], ['Sphyraenidae Carangidae Pomatomidae Belonidae', 'sardine minnow squid herring shrimp'], ['Gadiformes', 'herring crab shrimp bristle krill clam star'], ['Pleuronectiformes', 'bristle clam shrimp amphipod minnow star'], ['Mullidae', 'bristle crab shrimp clam star'],
  ['Oxudercinae', 'crab worm bristle algae snail'], ['Callionymidae', 'amphipod copepod bristle snail'], ['Gobiiformes Gobiesocidae', 'amphipod shrimp copepod bristle algae isopod'], ['Blenniiformes', 'algae amphipod redalgae copepod snail isopod'], ['Labridae', 'snail crab urchin shrimp mussel bristle isopod'], ['Lophiiformes', 'minnow shrimp crab squid herring'], ['Scorpaeniformes Scorpaenidae Synanceiidae Cottoidei Cottidae Triglidae', 'crab shrimp minnow amphipod bristle isopod'],
  ['Epinephelidae Serranidae Lutjanidae Moronidae', 'crab minnow squid octopus shrimp lobster sardine'], ['Haemulidae Lethrinidae Sciaenidae', 'bristle crab shrimp clam minnow star'], ['Acipenseridae', 'worm clam snail crayfish amphipod bristle'], ['Lepisosteidae Amiidae', 'crayfish minnow frog shrimp'], ['Polypteridae', 'worm minnow crayfish frog'], ['Myctophiformes Stomiiformes', 'krill copepod amphipod shrimp'], ['Ceratodontiformes', 'snail worm shrimp crayfish frog weed'], ['Coelacanthiformes', 'squid cuttle minnow octopus'],
  ['Petromyzontiformes', 'minnow herring sardine'], ['Myxiniformes', 'bristle herring shrimp worm'], ['Echeneidae', 'copepod isopod shrimp krill'], ['Holocentriformes Holocentridae Apogonidae', 'shrimp crab amphipod copepod bristle'], ['Actinopterygii', 'shrimp worm amphipod copepod minnow snail'],
].map(([g, f]) => [g.split(' '), f.split(' ')]);

// names: the scientific names of every group the fish belongs to, its own included.
export function menuFor(id, names) {
  const own = [...names, ...names.map(n => n.split(' ')[0])], pool = [...(TABLE.find(([g]) => g.some(n => own.includes(n))) || TABLE.at(-1))[1]];
  let s = (Math.imul(id, 2654435761) ^ id >>> 7) >>> 0 || 1; const r = n => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s % n; }; // the same fish always gets the same menu
  for (let i = pool.length; i-- > 1;) { const j = r(i + 1); [pool[i], pool[j]] = [pool[j], pool[i]]; } pool.sort((a, b) => (b[0] === '!') - (a[0] === '!')); return pool.slice(0, 3).map(k => k.replace('!', ''));
}

// Width in the game, how many come together, how it moves: near the floor, near the surface, swimming, or drifting.
export const FOODS = {
  shrimp: [66, 3], jelly: [60, 1], krill: [54, 4], copepod: [40, 5], flea: [32, 5], worm: [60, 2], algae: [60, 2], minnow: [76, 3, 'swim'], crab: [88, 1, 'low'], snail: [50, 2, 'low'], fly: [50, 2, 'high'], squid: [92, 1, 'swim'],
  mussel: [56, 2, 'low'], clam: [48, 2, 'low'], urchin: [54, 1, 'low'], star: [68, 1, 'low'], crayfish: [84, 1, 'low'], lobster: [98, 1, 'low'], frog: [74, 1, 'high'], dragonfly: [66, 2], mosquito: [50, 3, 'high'], beetle: [50, 2, 'high'], grasshopper: [70, 1, 'high'],
  kelp: [70, 2], redalgae: [62, 2], weed: [70, 2], sponge: [66, 1, 'low'], coral: [72, 1, 'low'], sardine: [84, 3, 'swim'], herring: [90, 2, 'swim'], amphipod: [44, 4], bristle: [68, 1, 'low'], isopod: [46, 3], cuttle: [90, 1, 'swim'], octopus: [88, 1, 'low'],
};
const OLD = ['shrimp', 'jelly', 'coral'];
export const foodSrc = k => `img/${OLD.includes(k) ? 'decor' : 'food'}/${k}.webp`, NEWFOOD = Object.keys(FOODS).filter(k => !OLD.includes(k));
