// Emberwick Light — the five explorable rooms.
// Each room is a named place in the fiction with its own palette, focal
// point and flavour line. The painting itself lives in art.js; this file is
// the map the HUD, the campaign screen and the save file all read from.
export const ROOM_ORDER = ['lantern', 'stairs', 'cottage', 'beach', 'workshop'];

export const ROOMS = {
  lantern: {
    id: 'lantern',
    name: 'Lantern Room',
    short: 'Lantern',
    blurb: 'The Great Lens stands dark above the fog.',
    palette: { sky: '#1b2a4a', skyLow: '#3a2f5e', floor: '#2c2118', accent: '#f2b544' },
    focal: 'The Great Lens',
  },
  stairs: {
    id: 'stairs',
    name: 'Lighthouse Stair',
    short: 'Stair',
    blurb: 'One hundred and twelve steps, and a cabinet that will not open.',
    palette: { sky: '#241d33', skyLow: '#3c2a44', floor: '#33261a', accent: '#c98a4b' },
    focal: 'The Keeper Cabinet',
  },
  cottage: {
    id: 'cottage',
    name: "Keeper's Cottage",
    short: 'Cottage',
    blurb: 'Warmth, tea, and a cat who knows where things are hidden.',
    palette: { sky: '#3a2417', skyLow: '#5c3a22', floor: '#4a2f1d', accent: '#e07840' },
    focal: 'The Hearth',
  },
  beach: {
    id: 'beach',
    name: 'Tidepool Beach',
    short: 'Beach',
    blurb: 'The wreck of the Gullwing, and tidepools full of small secrets.',
    palette: { sky: '#14333d', skyLow: '#1f4d4a', floor: '#3d3323', accent: '#57c8b0' },
    focal: 'The Wreck',
  },
  workshop: {
    id: 'workshop',
    name: "Clockmaker's Workshop",
    short: 'Workshop',
    blurb: 'Gears, oil, and Old Bram, who has not wound his clock in years.',
    palette: { sky: '#2b2118', skyLow: '#4a3419', floor: '#2e2013', accent: '#d8a24a' },
    focal: 'The Great Clock',
  },
};

export function roomById(id) {
  return ROOMS[id] || ROOMS.lantern;
}

export function roomIndex(id) {
  return ROOM_ORDER.indexOf(id);
}
