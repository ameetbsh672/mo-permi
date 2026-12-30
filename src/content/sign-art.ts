// Every sign is drawn here from simple shapes, on a 100 x 100 board.
// None of the official artwork is copied.

const RED = '#D3202A';
const BLUE = '#1B62B5';
const GREEN = '#1B7A43';
const INK = '#161616';
const YELLOW = '#F2C521';
const ROAD = '#8D9196';

const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${body}</svg>`;
const p = (d: string, fill = INK) => `<path d="${d}" fill="${fill}"/>`;
const line = (d: string, width = 7, color = INK, dash = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round"${dash && ` stroke-dasharray="${dash}"`}/>`;
const dot = (x: number, y: number, r: number, fill = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const box = (x: number, y: number, w: number, h: number, fill = INK, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const at = (x: number, y: number, scale: number, body: string, turn = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})">${body}</g>`;
const flip = (body: string) => `<g transform="translate(100 0) scale(-1 1)">${body}</g>`;
const word = (text: string, y: number, size: number, fill = INK, x = 50) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="bold" font-family="sans-serif" text-anchor="middle" fill="${fill}">${text}</text>`;

const warning = (body: string) =>
  svg(`<path d="M50 9 95 88H5Z" fill="#fff" stroke="${RED}" stroke-width="9" stroke-linejoin="round"/>${body}`);
const ring = (body: string, fill = '#fff') =>
  svg(`<circle cx="50" cy="50" r="43" fill="${fill}" stroke="${RED}" stroke-width="9"/>${body}`);
const slash = `<path d="M20 20 80 80" stroke="${RED}" stroke-width="8"/>`;
const order = (body: string) => svg(dot(50, 50, 47, BLUE) + body);
const plate = (body: string, fill = BLUE) => svg(box(6, 6, 88, 88, fill, 7) + body);
const road = (body: string) => svg(box(8, 0, 84, 100, ROAD) + body);

// Symbols are centred on 0,0 and about 40 wide.
/** An arrow pointing up. */
const arrow = (fill: string, half = 20, shaft = 4) =>
  p(`M0 ${-half} 11 ${-half + 13}H${shaft}V${half}H${-shaft}V${-half + 13}H-11Z`, fill);
const carFront = (fill = INK, glass = '#fff') =>
  p('M-12-13H12L16-2Q20-1 20 3V13H15V17H9V13H-9V17H-15V13H-20V3Q-20-1-16-2Z', fill) +
  p('M-9.5-9.500H9.500L12-2H-12Z', glass) + dot(-14, 5, 2.6, glass) + dot(14, 5, 2.6, glass);
const truck = (fill = INK, bg = '#fff') =>
  box(-22, -14, 27, 22, fill) + p('M7-8H15L22 0V8H7Z', fill) + p('M10-5H14L18 0H10Z', bg) +
  dot(-14, 9, 5, bg) + dot(14, 9, 5, bg) + dot(-14, 9, 3.6, fill) + dot(14, 9, 3.6, fill);
const bus = (fill = INK, bg = '#fff') =>
  box(-26, -12, 52, 20, fill, 3) + [-22, -13, -4, 5, 14].map((x) => box(x, -8, 7, 7, bg)).join('') +
  dot(-15, 9, 5, bg) + dot(15, 9, 5, bg) + dot(-15, 9, 3.6, fill) + dot(15, 9, 3.6, fill);
const wheel = (x: number, y: number, r: number, c: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="2.6"/>`;
const cycle = (c = INK) =>
  wheel(-13, 6, 9, c) + wheel(13, 6, 9, c) +
  line('M-13 6-6-7H8L0 6H-13M0 6-7-10M13 6 7-12H12M-11-11H-4', 2.6, c);
const moped = (c = INK) =>
  wheel(-13, 7, 8, c) + wheel(13, 7, 8, c) +
  line('M-13 7-8-3H2L8 0 13 7 7-13H13', 3, c) + p('M-14-8H-3V-3H-13Z', c) + p('M-6 0H5L3 8H-5Z', c);
const motorcycle = (c = INK) =>
  wheel(-14, 9, 7.5, c) + wheel(14, 9, 7.5, c) + p('M-20-1-4-2 2-6 10-4 12 0 5 8H-6L-10 2Z', c) +
  line('M14 9 8-6', 3, c) + p('M-9-3Q-10-15 0-15L9-8 7-5-1-9 0-3Z', c) + dot(3, -18, 4.2, c);
const walker = (c = INK) =>
  dot(2, -17, 4.2, c) + line('M1-11 0 2M0 2-8 17M0 2 7 9 8 18M1-9-8-2-9 3M1-9 9-3 12 1', 4.2, c) + line('M1-11 0 3', 7, c);
const child = (c = INK) =>
  dot(1, -12, 3.6, c) + line('M0-7 0 4', 6.5, c) + line('M0 3-7 14M0 3 6 8 5 15M0-6-8-1M0-6 8-2', 3.2, c);
const tractor = (c = INK, bg = '#fff') =>
  p('M-16-14H2L4-3H18V7H-16Z', c) + p('M-12-11H-1L1-3H-12Z', bg) + box(10, -11, 3, 9, c) +
  dot(-9, 6, 11.5, bg) + dot(-9, 6, 10, c) + dot(-9, 6, 4, bg) + dot(14, 10, 7, bg) + dot(14, 10, 5.5, c) + dot(14, 10, 2, bg);
const plane = p('M0-22Q4-20 3-8L20 5V10L3 4 2 14 8 18V21L0 19-8 21V18L-2 14-3 4-20 10V5L-3-8Q-4-20 0-22Z');
const cow =
  p('M-22-7Q-12-11 8-10L14-14 17-12 22-10 25-4 21-1 16-2 13 5V16H9V7H-10L-12 16H-16L-17 4-20 0-21 9H-23Z') + line('M15-13 13-17M18-13 20-17', 1.8);
const deer =
  p('M-20 3Q-19-4-12-4L4-7 11-17 19-14 18-11 13-10 8 2 18 9 16 12 3 5-8 5-16 14-13 20-16 21-20 14-15 5Z') +
  line('M12-16 6-26M9-21 3-22M14-16 16-27M15-21 21-24', 2);
const train =
  box(-20, -4, 25, 12, INK, 2) + box(4, -13, 14, 21) + box(7, -10, 7, 7, '#fff') + box(-16, -13, 5, 10) +
  [-14, -5, 11].map((x) => dot(x, 11, 5)).join('') + p('M-20 8-26 14H-18Z') + dot(-10, -19, 4) + dot(-3, -23, 5) + dot(7, -23, 4);
const horn = p('M-20-4 4-5 16-12V12L4 5-20 4Q-24 0-20-4Z') + dot(-20, 0, 6);
/** Three arrows chasing each other clockwise, the way traffic goes round when it keeps left. */
const circulating = (c: string, r = 17, w = 6) =>
  [0, 120, 240]
    .map((turn) =>
      at(0, 0, 1, line(`M${-r * 0.77} ${-r * 0.64}A${r} ${r} 0 0 1 ${r * 0.5} ${-r * 0.87}`, w, c) +
        at(r * 0.56, -r * 0.83, 1, p('M0-9 9 3H-9Z', c), 124), turn))
    .join('');

const checkpoint = (label: string) =>
  ring(word('STOP', 41, 20) + box(17, 46, 66, 8, INK, 4) + (label && word(label, 68, label.length > 7 ? 11 : 13)));
const bend = line('M38 78V62Q38 50 51 46', 9) + p('M49 36 66 41 54 56Z');
const zigzag = line('M61 78V58L39 66V48', 8) + p('M29 50 39 34 49 50Z');
const sideRoad = (d: string) => p('M50 32 58 43V79H42V43Z') + line(d, 7);
const turn = line('M41 74V46H56', 9) + p('M54 32 72 46 54 60Z');
const uTurn = line('M39 72V46Q39 32 50 32T61 46V60', 9) + p('M50 56H72L61 73Z');
const gradient = (d: string, label: string, angle: number) =>
  p(d) + `<text x="0" y="0" transform="translate(50 57) rotate(${angle})" font-size="16" font-weight="bold" font-family="sans-serif" text-anchor="middle" fill="${INK}">${label}</text>`;
const motorway = (c: string) =>
  p('M28 86 41 30H47L46 86ZM72 86 59 30H53L54 86Z', c) + box(16, 44, 68, 8, c) + p('M16 44H22V62H16ZM78 44H84V62H78Z', c);

const art = {
  // Warning
  'bend-right': warning(bend),
  'bend-left': warning(flip(bend)),
  'double-bend-left': warning(zigzag),
  'double-bend-right': warning(flip(zigzag)),
  crossroads: warning(sideRoad('M27 62H73')),
  'side-road-left': warning(sideRoad('M27 60H50')),
  'side-road-right': warning(sideRoad('M50 60H73')),
  'oblique-left': warning(sideRoad('M50 55 30 75')),
  'oblique-right': warning(sideRoad('M50 55 70 75')),
  staggered: warning(sideRoad('M28 68H50M50 55H70')),
  'crossing-ahead': warning(at(50, 55, 0.95, walker()) + line('M22 76H78', 3, INK, '8 4')),
  children: warning(at(41, 60, 1.05, child()) + at(61, 62, 0.9, child())),
  roadworks: warning(dot(56, 34, 4.5) + line('M54 41 49 57', 8) + line('M49 56 58 66 57 78M49 56 42 66 45 78', 4.5) + line('M54 43 45 53 36 60M53 45 60 53 44 63', 4) + line('M60 46 34 68', 2.5) + p('M20 79Q29 64 40 79Z')),
  'narrow-both': warning(line('M35 78V65L43 53V34M65 78V65L57 53V34', 6)),
  'narrow-right': warning(line('M39 78V34M63 78V65L55 53V34', 6)),
  'roundabout-ahead': warning(at(50, 61, 0.95, circulating(INK))),
  'two-way': warning(at(41, 58, 1, arrow(INK, 19, 3.2)) + at(60, 58, 1, arrow(INK, 19, 3.2), 180)),
  'two-way-across': warning(at(53, 54, 0.95, arrow(INK, 20, 3.2), 90) + at(47, 72, 0.95, arrow(INK, 20, 3.2), 270)),
  'lights-ahead': warning(box(41, 32, 18, 47, INK, 8) + dot(50, 41, 6, RED) + dot(50, 55.5, 6, '#F2A900') + dot(50, 70, 6, GREEN)),
  'lane-closed': warning(at(41, 57, 1, arrow(INK, 21, 3.5)) + box(56, 60, 5, 19) + box(50, 54, 17, 7, RED)),
  'falling-rocks': warning(p('M22 79 42 38 47 48 50 58 56 66 60 79Z') + dot(56, 47, 3.5) + dot(60, 57, 4) + dot(68, 67, 5) + dot(72, 77, 3)),
  'loose-gravel': warning(at(63, 60, 0.7, carFront()) + [[42, 70, 3], [36, 63, 2.5], [32, 72, 3], [40, 56, 2], [27, 78, 2.5], [44, 78, 2.5], [35, 53, 1.8]].map(([x, y, r]) => dot(x, y, r)).join('')),
  'uneven-road': warning(p('M22 78V72Q36 54 44 66 50 73 56 66 64 54 78 72V78Z')),
  'hump-bridge': warning(p('M20 74H30Q36 56 50 56T70 74H80V79H62Q60 67 50 67T38 79H20Z')),
  slippery: warning(at(50, 47, 0.72, carFront(), -8) + line('M42 61Q34 66 44 70T38 79M57 60Q50 65 60 69T54 79', 4)),
  descent: warning(gradient('M22 79V52L76 79Z', '10%', 26)),
  ascent: warning(gradient('M78 79V52L24 79Z', '10%', -26)),
  'cyclists-ahead': warning(at(50, 64, 1.05, cycle())),
  crosswind: warning(box(30, 40, 4, 39) + p('M34 42 48 45V59L34 62Z') + p('M50 45.5 60 48V59L50 59ZM62 48.5 74 53V58L62 59Z')),
  airfield: warning(at(50, 61, 0.9, plane, 45)),
  'level-gate': warning([28, 38, 48, 58, 68].map((x) => p(`M${x} 78V53L${x + 3} 49 ${x + 6} 53V78Z`)).join('') + box(25, 57, 52, 4) + box(25, 69, 52, 4)),
  'level-open': warning(at(51, 65, 0.95, train)),
  quay: warning(p('M18 79V60H47V79Z') + at(59, 53, 0.62, carFront(), 40) + line('M50 73Q54 68 58 73T66 73 74 73 82 73M50 80Q54 75 58 80T66 80 74 80 82 80', 2.6)),
  cattle: warning(at(48, 62, 1, cow)),
  'wild-animals': warning(at(49, 60, 0.95, deer)),
  danger: warning(p('M44 33H56L53 62H47Z') + dot(50, 72, 5.5)),
  hump: warning(p('M22 78V74H32Q40 63 50 63T68 74H78V78Z')),
  chevrons: svg(box(2, 34, 96, 32, INK, 2) + [8, 38, 68].map((x) => p(`M${x + 14} 37H${x + 24}L${x + 12} 50 ${x + 24} 63H${x + 14}L${x + 2} 50Z`, '#fff')).join('')),
  // Priority
  'give-way': svg(`<path d="M50 90 5 12H95Z" fill="#fff" stroke="${RED}" stroke-width="10" stroke-linejoin="round"/>`),
  stop: svg(p('M31 4H69L96 31V69L69 96H31L4 69V31Z', RED) + `<path d="M33 9H67L91 33V67L67 91H33L9 67V33Z" fill="none" stroke="#fff" stroke-width="2.5"/>` + word('STOP', 60, 28, '#fff')),
  'oncoming-first': ring(at(37, 50, 1.05, arrow(RED, 20, 4)) + at(63, 50, 1.25, arrow(INK, 21, 4.5), 180)),
  'priority-over': plate(at(36, 50, 1.6, arrow('#fff', 21, 4)) + at(70, 60, 0.95, arrow(RED, 21, 4.5), 180)),
  // Prohibitory
  'no-entry': svg(dot(50, 50, 47, RED) + box(16, 41, 68, 18, '#fff', 1)),
  'no-vehicles': ring(''),
  'no-motor': ring(at(50, 49, 1.35, carFront())),
  'no-motorcycles': ring(at(50, 53, 1.3, motorcycle())),
  'no-cycles': ring(at(50, 52, 1.35, cycle())),
  'no-mopeds': ring(at(50, 51, 1.35, moped())),
  'no-goods': ring(at(50, 52, 1.25, truck())),
  'no-pedestrians': ring(at(49, 51, 1.3, walker())),
  'no-tractors': ring(at(50, 49, 1.35, tractor())),
  'no-buses': ring(at(50, 51, 1.1, bus())),
  'max-width': ring(word('2m', 59, 27) + p('M12 40 26 50 12 60ZM88 40 74 50 88 60Z')),
  'max-height': ring(word('3.5m', 58, 22) + p('M40 13H60L50 29ZM40 87H60L50 71Z')),
  'max-axle': ring(word('2T', 41, 26) + p('M44 46H56L50 57Z') + box(27, 65, 46, 5) + box(24, 57, 9, 21, INK, 3) + box(67, 57, 9, 21, INK, 3)),
  'max-length': ring(at(50, 34, 0.95, truck()) + word('10m', 63, 19) + line('M28 74H72', 3) + p('M20 74 31 68V80ZM80 74 69 68V80Z')),
  'no-carts': ring(line('M20 49H62M30 45H52', 4) + wheel(40, 55, 9, INK) + at(68, 50, 0.85, walker())),
  'no-left': ring(flip(turn) + slash),
  'no-right': ring(turn + slash),
  'no-u-turn': ring(uTurn + slash),
  'no-overtaking': ring(at(33, 50, 0.76, carFront()) + at(67, 50, 0.76, carFront(RED))),
  'no-overtaking-goods': ring(at(31, 52, 0.62, carFront()) + at(66, 48, 0.85, truck(RED))),
  'max-speed': ring(word('50', 64, 40)),
  'no-horn': ring(at(52, 50, 1.25, horn) + slash),
  'stop-check': checkpoint(''),
  'stop-police': checkpoint('POLICE'),
  'stop-children': checkpoint('CHILDREN'),
  'stop-customs': checkpoint('CUSTOMS'),
  'end-prohibitions': svg(`<circle cx="50" cy="50" r="46" fill="#fff" stroke="${INK}" stroke-width="2"/>` + line('M22 70 70 22M26 74 74 26M30 78 78 30M18 66 66 18', 2.6)),
  'no-parking': ring(slash, '#2F7FD6'),
  'no-stopping': ring(slash + `<path d="M80 20 20 80" stroke="${RED}" stroke-width="8"/>`, '#2F7FD6'),
  'board-stop': svg(dot(50, 50, 47, RED) + word('STOP', 60, 28, '#fff')),
  'board-go': svg(dot(50, 50, 47, GREEN) + word('GO', 62, 34, '#fff')),
  // Mandatory
  'turn-left': order(at(50, 50, 1.5, arrow('#fff', 21, 4.5), 270)),
  'ahead-only': order(at(50, 50, 1.5, arrow('#fff', 21, 4.5))),
  'right-ahead': order(turn.replaceAll(INK, '#fff')),
  'ahead-or-right': order(at(38, 49, 1.35, arrow('#fff', 22, 3.5)) + box(38, 57, 24, 9, '#fff') + p('M60 47 78 61.5 60 76Z', '#fff')),
  'keep-left': order(at(50, 50, 1.5, arrow('#fff', 20, 4.5), 225)),
  'keep-right': order(at(50, 50, 1.5, arrow('#fff', 20, 4.5), 135)),
  'either-side': order(at(33, 53, 1.15, arrow('#fff', 21, 4.5), 205) + at(67, 53, 1.15, arrow('#fff', 21, 4.5), 155)),
  roundabout: order(at(50, 50, 1.55, circulating('#fff'))),
  'cycle-route': order(at(50, 51, 1.5, cycle('#fff'))),
  'bus-route': order(at(50, 50, 1.3, bus('#fff', BLUE))),
  footpath: order(at(43, 48, 1.35, walker('#fff')) + at(68, 58, 0.95, child('#fff'))),
  'min-speed': order(word('30', 65, 42, '#fff')),
  'end-min-speed': order(word('30', 65, 42, '#fff') + `<path d="M84 16 16 84" stroke="${RED}" stroke-width="8"/>`),
  // Information
  'dead-end-ahead': plate(box(18, 14, 13, 72, '#fff') + box(31, 43, 38, 13, '#fff') + box(68, 32, 12, 35, RED)),
  'dead-end': plate(box(43, 30, 14, 58, '#fff') + box(26, 16, 48, 15, RED)),
  hospital: plate(p('M28 20H42V43H58V20H72V80H58V56H42V80H28Z', '#fff')),
  crossing: plate(p('M50 14 88 84H12Z', '#fff') + at(50, 57, 0.95, walker()) + line('M26 78H76', 2.6, INK, '7 4')),
  'motorway-start': plate(motorway('#fff')),
  'motorway-end': plate(motorway('#fff') + `<path d="M90 10 10 90" stroke="${RED}" stroke-width="8"/>`),
  'one-way': plate(at(50, 50, 1.65, arrow('#fff', 21, 4.5))),
  'one-way-side': svg(box(2, 26, 96, 48, BLUE, 5) + at(50, 50, 1.7, arrow('#fff', 21, 4.5), 90)),
  'sign-in': svg(box(6, 22, 88, 56, BLUE, 6) + word('IN', 63, 38, '#fff')),
  'sign-out': svg(box(6, 22, 88, 56, BLUE, 6) + word('OUT', 62, 34, '#fff')),
  'sign-no-exit': svg(box(6, 16, 88, 68, BLUE, 6) + word('NO', 46, 26, '#fff') + word('EXIT', 73, 26, '#fff')),
  'sign-no-entry': svg(box(6, 16, 88, 68, BLUE, 6) + word('NO', 46, 25, '#fff') + word('ENTRY', 73, 23, '#fff')),
  'hump-here': plate(p('M50 14 88 84H12Z', '#fff') + p('M22 80V75H34Q42 64 50 64T66 75H78V80Z')),
  'dual-carriageway': svg(`<rect x="3" y="25" width="94" height="50" rx="5" fill="#fff" stroke="${INK}" stroke-width="3"/>` + word('Dual', 47, 16) + word('carriageway', 65, 14)),
  parking: plate(`<path fill-rule="evenodd" d="M31 18H54Q73 18 73 38T54 58H45V82H31ZM45 30V46H53Q59 46 59 38T53 30Z" fill="#fff"/>`),
  direction: plate(line('M66 84V30M66 56H34', 9, '#fff') + p('M54 32 66 14 78 32ZM36 42 18 56 36 70Z', '#fff') + word('Port Louis', 28, 9, '#fff', 32) + word('Bambous', 82, 9, '#fff', 32), GREEN),
  // Road markings, seen from above, driving up the page
  'edge-line': road(box(20, 0, 5, 100, '#fff')),
  'centre-line': road([2, 40, 78].map((y) => box(47.5, y, 5, 14, '#fff')).join('')),
  'hazard-line': road([0, 36, 72].map((y) => box(47.5, y, 5, 28, '#fff')).join('')),
  'double-line': road(box(43, 0, 4, 100, '#fff') + [4, 40, 76].map((y) => box(53, y, 4, 18, '#fff')).join('')),
  'yellow-single': road(box(8, 0, 18, 100, '#C9CBCE') + box(33, 0, 6, 100, YELLOW)),
  'yellow-double': road(box(8, 0, 18, 100, '#C9CBCE') + box(31, 0, 5, 100, YELLOW) + box(40, 0, 5, 100, YELLOW)),
  'yellow-box': svg(box(0, 0, 100, 100, ROAD) + line('M12 12H88V88H12ZM12 37 37 12M12 62 62 12M12 88 88 12M38 88 88 38M63 88 88 63M88 37 63 12M88 62 38 12M88 88 12 12M62 88 12 38M37 88 12 63', 3.5, YELLOW)),
};

// Scenes seen from above, for questions about who goes first. "You" is the blue car.
const topCar = (x: number, y: number, fill: string, turn = 0) =>
  at(x, y, 1, box(-6, -10, 12, 20, fill, 3) + box(-4.5, -5, 9, 4, '#DCE9F5') + box(-4.5, 5, 9, 2.5, '#DCE9F5'), turn);
const GRASS = '#A9C49A';
const you = '#1457B8';
const them = '#D3202A';
const scenes = {
  'scene-roundabout': svg(
    box(0, 0, 100, 100, GRASS) + box(36, 0, 28, 100, ROAD) + box(0, 36, 100, 28, ROAD) + dot(50, 50, 33, ROAD) + dot(50, 50, 12, GRASS) +
      line('M38 82H50', 2, '#fff', '3 2') + topCar(43, 90, you) + topCar(73, 52, them, 184) + line('M71 65Q67 72 58 75', 2, '#fff') + p('M59 70 51 77 61 79Z', '#fff'),
  ),
  'scene-side-road': svg(
    box(0, 0, 100, 100, GRASS) + box(0, 22, 100, 32, ROAD) + box(35, 50, 30, 50, ROAD) + line('M0 38H100', 1.5, '#fff', '8 5') +
      line('M35 55H50', 2.5, '#fff', '4 2') + topCar(42.5, 69, you) + topCar(82, 46, them, -90) + topCar(18, 30, them, 90),
  ),
  'scene-crossing': svg(
    box(0, 0, 100, 100, ROAD) + box(0, 0, 8, 100, '#C9CBCE') + box(92, 0, 8, 100, '#C9CBCE') + line('M50 0V26M50 60V100', 1.5, '#fff', '7 5') +
      [10, 22, 34, 46, 58, 70, 82].map((x) => box(x, 30, 7, 20, '#fff')).join('') + topCar(24, 66, them) + topCar(38, 88, you) + dot(17, 40, 3.5, INK),
  ),
  'scene-bus': svg(
    box(0, 0, 100, 100, ROAD) + box(0, 0, 10, 100, '#C9CBCE') + line('M52 0V100', 1.5, '#fff', '8 5') + box(14, 20, 17, 42, '#E08A1E', 3) + box(16, 23, 13, 5, '#DCE9F5') +
      box(28, 18, 5, 5, YELLOW, 1) + box(28, 59, 5, 5, YELLOW, 1) + topCar(28, 84, you),
  ),
};

export type SignId = keyof typeof art;
export const signArt: Record<string, string> = { ...art, ...scenes };
export const signIds = Object.keys(art) as SignId[];
