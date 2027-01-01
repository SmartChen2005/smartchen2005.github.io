// Set only the fields you want to replace. Null retains the recorded artwork.
// Example: instinct: 'HUMAN NATURE', pixel: { fill: '#fc4', radius: 1 }
// The title accepts two strings. Use an empty string to remove a line.
export const edits = {
  instinct: null, // One string for all seven rows, or an array of seven strings/nulls.
  title: null,    // ['WE MAKE', 'THE NEW']
  pixel: null,    // Moving green square in DIGITAL EXPRESSION.
  bar: null,      // Expanding rule between the two title lines.
  font: 'Arial, sans-serif',
  // Optional final pass in 1760 × 1320 coordinates, indexed from frame zero.
  paint: null
};

// Left and right ink bounds for each of the seven rows at the recorded poses.
const rows = [
  [589,-240,1880,-70,1760,34,1629,132,1535,96,1691,58,1888,36,2156],
  [591,-85,1737,10,1627,111,1544,190,1499,185,1618,178,1795,138,1960],
  [594,6,1512,110,1481,183,1466,244,1471,269,1553,292,1663,296,1802],
  [596,66,1422,147,1424,209,1438,264,1463,301,1530,336,1613,359,1715],
  [599,114,1348,175,1381,228,1419,278,1459,324,1516,370,1575,410,1644],
  [602,123,1326,178,1369,230,1415,282,1459,332,1513,382,1566,430,1623],
  [605,64,1315,138,1364,210,1413,283,1459,356,1512,429,1563,501,1612],
  [608,-42,1310,67,1361,175,1412,284,1459,391,1514,499,1565,608,1616],
  [611,-116,1237,-5,1312,139,1388,284,1459,426,1538,570,1613,714,1689],
  [614,-170,1119,-47,1233,118,1348,283,1459,448,1577,613,1692,778,1822],
  [616,-205,1041,-50,1182,116,1322,283,1459,450,1603,617,1744,783,1850]
];

// Each line has a left edge, width, cap height, and six staggered baselines.
const title = [
  [1173,15,1760,234,251,152,225,96,201,44,1305,1473,1329,1334,1503,1334],
  [1175,35,1695,234,306,250,290,214,272,176,1228,1300,1250,1256,1301,1285],
  [1179,70,1600,234,442,430,437,418,430,403,1066,1095,1076,1076,1117,1088],
  [1184,77,1584,234,491,491,491,490,490,488,1006,1008,1008,1008,1011,1009],
  [1188,79,1579,233,493,493,493,493,493,493,1005,1005,1005,1005,1005,1005],
  [1193,133,1472,226,541,541,541,541,541,541,966,966,966,966,966,966],
  [1198,222,1295,212,623,623,623,623,623,623,903,903,903,903,903,903],
  [1202,233,1274,211,631,633,633,633,633,633,896,896,896,896,896,896],
  [1204,233,1274,211,586,613,618,629,632,633,898,896,896,896,896,896],
  [1206,233,1274,211,297,380,391,448,482,500,975,944,929,939,926,923],
  [1208,233,1274,211,37,119,125,222,313,380,1269,1179,1113,1167,1103,1065],
  [1211,233,1274,211,-300,-222,-150,-77,-10,72,1700,1540,1452,1550,1447,1352]
];

const pixel = [
  [1266,684,14],[1262,672,40],[1271,662,61],[1296,655,75],[1336,652,81],
  [1382,654,76],[1422,660,68],[1453,666,52],[1468,669,46],[1469,666,55],
  [1462,655,70],[1454,640,86],[1450,608,94],[1446,562,103],[1444,510,106],
  [1444,474,106],[1444,458,106],[1444,455,106],[1444,455,106],[1444,455,106],
  [1444,454,106],[1444,455,106],[1444,450,106],[1444,412,106],[1444,330,106],
  [1444,234,106],[1444,145,106],[1444,66,106],[1444,-20,106],[1444,-98,106]
];
const bar = [
  [1173,0],[1174,320],[1175,590],[1177,956],[1179,1139],[1182,1218],
  [1188,1208],[1191,1078],[1193,790],[1195,452],[1197,160],[1199,32],[1200,0]
];

function interpolate(keys, frame) {
  const i = keys.findIndex(key => key[0] >= frame);
  const a = keys[Math.max(i - 1, 0)], b = keys[i];
  const t = (frame - a[0]) / (b[0] - a[0] || 1);
  return a.slice(1).map((value, j) => value + (b[j + 1] - value) * t);
}

function lettering(ctx, text, x, width, height, baselines, color) {
  if (!text) return;
  ctx.save();
  ctx.font = '160px ' + edits.font;
  ctx.fillStyle = color;
  const scale = height / ctx.measureText('H').actualBoundingBoxAscent;
  const glyphs = Array.from(text);
  const widths = glyphs.map(letter => ctx.measureText(letter).width);
  const advance = widths.reduce((a, b) => a + b);
  ctx.scale(width / advance, scale);
  let pen = x * advance / width;
  glyphs.forEach((letter, i) => {
    const j = Math.round(i * (baselines.length - 1) / Math.max(1, glyphs.length - 1));
    ctx.fillText(letter, pen, baselines[j] / scale);
    pen += widths[i];
  });
  ctx.restore();
}

function shape(ctx, style, x, y, w, h) {
  if (!w || !style.fill) return;
  ctx.fillStyle = style.fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, (style.radius || 0) * Math.min(w, h) / 2);
  ctx.fill();
}

export function paintLayers(ctx, frame) {
  ctx.save();
  if (edits.instinct !== null && frame >= 589 && frame <= 616) {
    const bounds = interpolate(rows, frame);
    const drift = Math.max(0, (frame - 602) / 14);
    [245,394,555,713,875,1036,1186].forEach((y, i) => {
      const text = Array.isArray(edits.instinct) ? edits.instinct[i] : edits.instinct;
      if (text == null) return;
      ctx.fillStyle = '#19e542';
      const baseline = y + (i - 3) * 7 * drift;
      ctx.fillRect(0, baseline - 128, 1760, 145);
      const x = bounds[2 * i];
      lettering(ctx, text, x, bounds[2 * i + 1] - x, 110,
        [baseline], i === 3 ? '#d1d0d3' : '#050305');
    });
  }
  if (edits.pixel && frame >= 648 && frame <= 677) {
    const [x, y, side] = pixel[frame - 648];
    ctx.fillStyle = '#cfced1';
    ctx.fillRect(x - 2, y - 2, side + 4, side + 5);
    shape(ctx, edits.pixel, x, y, side, side);
  }
  if (frame >= 1173 && frame <= 1211) {
    if (edits.title) {
      const [x, width, height, ...baselines] = interpolate(title, frame);
      for (const i of [0, 1]) {
        if (edits.title[i] == null) continue;
        ctx.fillStyle = '#d9d9d9';
        ctx.fillRect(0, i ? 676 : 0, 1760, 644);
        lettering(ctx, edits.title[i], x, width, height,
          baselines.slice(i * 6, i * 6 + 6), '#080808');
      }
    }
    if ((edits.bar || edits.title) && frame <= 1200) {
      const [width] = interpolate(bar, frame);
      const height = width / 20;
      ctx.fillStyle = '#d9d9d9';
      ctx.fillRect(240, 659 - height / 2 - 5, 1280, height + 10);
      shape(ctx, edits.bar || { fill: '#19e542' }, 880 - width / 2, 659 - height / 2, width, height);
    }
  }
  edits.paint?.(ctx, frame);
  ctx.restore();
}
