// Gran Turismo's opening, isolated from the pinned f50cc47 atlas.
import './render.js';
import './throw-avatar.js';
import './world-data.js';

export function createFlight(sky, mesh) {
  const { camera, dot, span, pose, meshBatch, clearCanvas, createRenderer } = window.grandTurismoRender;
  const throwAvatar = window.grandTurismoAvatar;
  const data = window.GRAND_TURISMO_MAP;
  const atlas = { sky, renderer: createRenderer(mesh) };
  const stoneCue = { start: 0.43, end: 0.534 };
  const byId = new Map(data.nodes.map(node => [node.id, node]));
  let stoneImpact, throwSetup, tavi;

  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const offset = (a, b, t) => a.map((value, i) => mix(value, b[i], t));

  function pointsOf(node) {
    return node.bounds.length ? node.bounds : [node.p];
  }

  function drawSky({ sky }, view, width, height) {
    const ctx = clearCanvas(sky, width, height);
    for (const [x, y, z, radius, brightness] of data.sky) {
      const direction = [x, y, z], depth = dot(view.depth, direction);
      if (depth <= .08) continue;
      const scale = height * .58 / depth;
      const px = width / 2 + dot(view.right, direction) * scale;
      const py = height / 2 - dot(view.up, direction) * scale;
      if (px < 0 || py < 0 || px > width || py > height) continue;
      ctx.fillStyle = `rgba(239,234,244,${Math.min(.86, brightness * 3)})`;
      ctx.beginPath(); ctx.arc(px, py, clamp(radius * scale, .45, 1.7), 0, Math.PI * 2); ctx.fill();
    }
  }

  function orbitPoint(center, angle, radius, rise) {
    return [center[0] - Math.sin(angle) * radius, center[1] + rise, center[2] - Math.cos(angle) * radius];
  }

  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const normalize = p => p.map(n => n / (Math.hypot(...p) || 1));

  function findStoneImpact() {
    const fragment = byId.get('2027100');
    const name = fragment?.scenery?.[0];
    if (!data.models.StarStone || name !== 'Fragments/AncientRuins/MonolithCrown') return null;
    const [points, faces] = data.models[name];
    // Center the impact on the outward face of this archived crown fragment.
    const [a, b, c] = faces.slice(6, 9).map(i => pose(...points.slice(i * 3, i * 3 + 3), fragment));
    const right = normalize(b.map((n, i) => n - a[i]));
    const normal = normalize(cross(right, c.map((n, i) => n - a[i])));
    return { point: a.map((n, i) => (n + b[i] + c[i]) / 3), right, up: cross(normal, right), normal };
  }

  function sigilStrokes() {
    const strokes = [];
    const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12, b = (i + 1) * Math.PI / 12;
      strokes.push([polar(a, .84), polar(b, .84), .050, true]);
      if (i % 6 !== 5) strokes.push([polar(a, 1), polar(b - .035, 1), .061, true]);
    }
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, center = polar(a, .71);
      const diamond = Array.from({ length: 4 }, (_, j) => polar(a + j * Math.PI / 2, j % 2 ? .034 : .065)
        .map((n, k) => n + center[k]));
      for (let j = 0; j < 4; j++) strokes.push([diamond[j], diamond[(j + 1) % 4], .036, false]);
      strokes.push([polar(a, .56), polar(a + Math.PI / 3, .56), .047, false]);
      strokes.push([polar(a, .34), polar(a, .47), .046, false]);
    }
    for (let i = 0; i < 4; i++) strokes.push([polar(i * Math.PI / 2, .035), polar(i * Math.PI / 2, .15), .04, false]);
    return strokes;
  }

  const runeStrokes = sigilStrokes();

  function surfaceSigil(impact, age) {
    const { point, right, up, normal } = impact;
    const pulse = Math.sin(Math.PI * clamp(age / .52, 0, 1));
    const vertices = [];
    for (const [a, b, width, outer] of runeStrokes) {
      const reveal = ease(clamp((age - (outer ? 0 : .13)) / .43, 0, 1));
      const radius = 1.68 * reveal * (1 + .07 * pulse);
      const tangent = normalize([b[0] - a[0], b[1] - a[1]]);
      const dx = -tangent[1] * width * .64, dy = tangent[0] * width * .64;
      const corners = [[a[0]-dx, a[1]-dy], [a[0]+dx, a[1]+dy], [b[0]+dx, b[1]+dy], [b[0]-dx, b[1]-dy]];
      for (const i of [0, 1, 2, 0, 2, 3]) {
        const [x, y] = corners[i];
        vertices.push(...point.map((n, k) => n + normal[k] * .026 + radius * (right[k] * x + up[k] * y)),
          1, .16 + pulse * .09, .14);
      }
    }
    const opacity = .96 * (1 - ease(clamp((age - .68) / .32, 0, 1)));
    return { batch: { vertices: Float32Array.from(vertices) }, opacity, gain: 1.53 };
  }

  const setupStart = stoneCue.start - .032;
  const windupStart = stoneCue.start - .010;
  const stoneLaunch = stoneCue.start + .031;
  const stoneHit = stoneCue.start + .066;
  const gestureDuration = (stoneLaunch - windupStart) / throwAvatar.release;

  function prepareThrow(width, height) {
    if (throwSetup?.width === width && throwSetup.height === height) return throwSetup;
    const entry = flightCamera(stoneLaunch, width, height);
    const frame = camera(entry.yaw, entry.elevation, entry.center, entry.scale, 0, 0);
    const near = 24;
    const narrow = clamp((1.25 - width / height) / .8, 0, 1);
    const eye = entry.center.map((n, i) => n - frame.depth[i] * entry.distance);
    const from = eye.map((n, i) => n + frame.depth[i] * near -
      frame.right[i] * width / height * near * mix(.23, -.045, narrow) + frame.up[i] * near * .29);
    const lead = stonePosition(.01, from);
    const throwYaw = Math.atan2(lead[0] - from[0], lead[2] - from[2]);
    const avatar = throwAvatar.stage(from, entry.yaw, throwYaw);
    throwSetup = { width, height, eye, aim: entry.center, direction: frame.depth, from, avatar };
    return throwSetup;
  }

  function stonePosition(t, from) {
    const target = stoneImpact.point.map((n, i) => n + stoneImpact.normal[i] * .98);
    // Bow around the fragment to meet the marked face from the open side.
    const p = from.map((n, i) => mix(n, target[i], t) + stoneImpact.normal[i] * 12 * Math.sin(Math.PI * t));
    p[1] += 14 * t * (1 - t);
    return p;
  }

  function stoneShot(base, progress, width, height) {
    if (!stoneImpact || progress < setupStart || progress >= stoneCue.end + .032) {
      return { view: base, effects: [] };
    }
    const setup = prepareThrow(width, height);
    const elapsed = clamp((progress - stoneLaunch) / (stoneHit - stoneLaunch), 0, 1);
    const t = elapsed * (1 - .72 * (1 - elapsed) ** 3);
    const p = stonePosition(t, setup.from);
    const narrow = clamp((1.25 - width / height) / .8, 0, 1);
    const anticipation = .010 * (1 - narrow);
    const inFlight = ease(clamp((progress - stoneLaunch - anticipation) / (.041 - anticipation), 0, 1));
    const dollyOut = 1 - ease(clamp((progress - stoneCue.end + .021) / .053, 0, 1));
    const weight = inFlight * dollyOut;
    const direction = camera(base.yaw, base.elevation, base.center, base.scale, 0, 0).depth;
    const orbitEye = base.center.map((n, i) => n - direction[i] * base.distance);
    const { point, normal, right, up } = stoneImpact;
    const portrait = clamp(1 - width / height, 0, 1);
    const drift = ease(clamp((progress - stoneLaunch) / (stoneCue.end - stoneLaunch), 0, 1));
    const closeEye = point.map((n, i) => n + normal[i] * (21 + 12 * portrait) +
      right[i] * mix(-10, -3, drift) + up[i] * 4.5);
    const cueEntry = ease(clamp((progress - setupStart) / .031, 0, 1));
    const setupWeight = cueEntry * (1 - inFlight);
    const creep = cueEntry * .92;
    const forward = (point) => point.map((value, i) => value + setup.direction[i] * creep);
    const eye = offset(offset(orbitEye, forward(setup.eye), setupWeight), closeEye, weight);
    // Lead the throw toward the surface so the camera drifts past the stone instead of locking to it.
    const lead = mix(.62, .10, narrow);
    const aimWeight = 1 - (1 - weight) ** (1 + 2 * narrow);
    const aim = offset(offset(base.center, forward(setup.aim), setupWeight), offset(p, point, lead), aimWeight);
    const view = flightView(eye, aim, aim, 0, base.focus, base.range, height);
    // Keep the drawn-back hand inside the narrow frame until the stone leaves it.
    const portraitMargin = .16 * narrow * (1 - ease(clamp((progress - stoneLaunch) / .014, 0, 1)));
    const windupMargin = mix(.033, .165, narrow) * (1 - ease(clamp((progress - stoneLaunch + .016) / .015, 0, 1)));
    view.frameX = mix((base.frameX ?? .5) + setupWeight * (portraitMargin + windupMargin), .56, weight);
    view.frameY = mix(base.frameY ?? .5, .45, weight);
    const releaseFraming = ease(clamp((progress - stoneLaunch) / .005, 0, 1)) *
      (1 - ease(clamp((progress - stoneLaunch - .009) / .025, 0, 1)));
    view.scale *= mix(1, .86, narrow * releaseFraming);

    const effects = [];
    const shadow = Math.min(ease(clamp((progress - windupStart) / .023, 0, 1)),
      1 - ease(clamp((progress - stoneLaunch - .012) / .032, 0, 1)));
    const exposure = mix(1, .65, shadow);
    const age = (progress - stoneHit) / (stoneCue.end - stoneHit);
    if (age >= 0 && age < 1) effects.push(surfaceSigil(stoneImpact, age));
    const avatarOpacity = Math.min(ease(clamp((progress - stoneCue.start + .002) / .009, 0, 1)),
      1 - ease(clamp((progress - stoneLaunch - .014) / .014, 0, 1)));
    const avatar = avatarOpacity > 0 ? setup.avatar(clamp((progress - windupStart) / gestureDuration, 0, 1)) : null;
    if (avatar) effects.push({ batch: avatar.batch, opacity: avatarOpacity, gain: 1.19, solid: true });
    const opacity = Math.min(1 - ease(clamp((progress - stoneHit) / .006, 0, 1)), progress < stoneLaunch ? avatarOpacity : 1);
    if (opacity <= 0) return { view, effects, exposure };
    const spin = 1 + 5 * t, diameter = mix(4.9, 12, ease(clamp((progress - stoneLaunch) / .019, 0, 1)));
    const size = [diameter, diameter, diameter];
    const q = [0, .8 * Math.sin(spin), .6 * Math.sin(spin), Math.cos(spin)];
    const parts = [['StarStone', ['#d9d9d9', '#212429', '#e6080a', '#fa151b']]];
    const position = progress < stoneLaunch ? avatar.grip : p;
    effects.push({ batch: meshBatch(data.models, [{ p: position, q, size, parts }]), opacity, gain: 1.22 });
    return { view, effects, exposure };
  }

  function orbitVelocity(angle, speed, riseSpeed = 0) {
    return [-Math.cos(angle) * speed, riseSpeed, Math.sin(angle) * speed];
  }

  function cruise(from, to, leaving, arriving, progress, start, end) {
    // Endpoint velocities are in metres per unit of scroll, shared with adjoining arcs.
    const duration = end - start, t = (progress - start) / duration, p = ease(t);
    return offset(from, to, p).map((value, i) => value +
      duration * t * (1 - t) * ((1 - t) * leaving[i] - t * arriving[i]));
  }

  function flightView(eye, aim, nextAim, blend, focus, range, height, turnDirection = 0) {
    const directions = [aim, nextAim].map(target => {
      const [x, y, z] = target.map((value, i) => value - eye[i]);
      return [Math.atan2(x, z), -Math.atan2(y, Math.hypot(x, z)), Math.hypot(x, y, z)];
    });
    const [[a, pitch, near], [b, nextPitch, far]] = directions;
    let turn = Math.atan2(Math.sin(b - a), Math.cos(b - a));
    // Pick a side when the landmarks pass opposite each other during a cruise.
    if (turnDirection * turn < 0) turn += turnDirection * 2 * Math.PI;
    const yaw = a + turn * blend;
    const elevation = mix(pitch, nextPitch, blend), distance = mix(near, far, blend);
    const flat = Math.cos(elevation) * distance;
    const center = [eye[0] + Math.sin(yaw) * flat, eye[1] - Math.sin(elevation) * distance,
      eye[2] + Math.cos(yaw) * flat];
    return { yaw, elevation, distance, center, focus, range, scale: height * .9 / distance };
  }

  function flightCamera(progress, width, height) {
    const treeExit = .60, portalArrival = .665, taviArrival = .761, portalExit = .857, treePass = .93;
    const portrait = clamp((1 - width / height) / .55, 0, 1);
    const shipCenter = ship ? span(pointsOf(ship)).center : data.spawn;
    const veil = portal?.p || data.spawn;
    const startRadius = 66 + portrait * 26, treeRadius = startRadius + 37;
    const treeStart = .45, treeSweep = -3 * Math.PI, treeAngle = treeStart + treeSweep;
    const startRise = 16.5, endRise = 28;
    if (progress <= treeExit) {
      const t = progress / treeExit, turn = mix(t, ease(t), .4);
      const eye = orbitPoint(treeCenter, treeStart + treeSweep * turn, mix(startRadius, treeRadius, ease(turn)), mix(startRise, endRise, t));
      const aim = [treeCenter[0], treeCenter[1] + 2.3 * (1 - ease(t)), treeCenter[2]];
      return flightView(eye, aim, aim, 0, treeCenter, mix(160, 218, ease(t)), height);
    }

    // The portal orbit starts on its ship-facing side. Its tangent points left across the route.
    const portalAngle = Math.atan2(veil[0] - shipCenter[0], veil[2] - shipCenter[2]);
    const portalRadius = 52 + portrait * 32;
    const portalFront = orbitPoint(veil, portalAngle, portalRadius, 11);
    const angularSpeed = Math.PI * 2 * .62 / (taviArrival - portalArrival);
    const portalVelocity = orbitVelocity(portalAngle, portalRadius * angularSpeed);
    if (progress < portalArrival) {
      const leaving = orbitPoint(treeCenter, treeAngle, treeRadius, endRise);
      const velocity = orbitVelocity(treeAngle, treeRadius * treeSweep * .6 / treeExit, (endRise - startRise) / treeExit);
      const eye = cruise(leaving, portalFront, velocity, portalVelocity, progress, treeExit, portalArrival);
      const blend = ease((progress - treeExit) / (portalArrival - treeExit));
      return flightView(eye, treeCenter, veil, blend, offset(treeCenter, veil, blend), mix(218, 200, blend), height, 1);
    }
    const companion = tavi?.p || veil;
    const companionRadius = tavi ? 4.8 + portrait * 1.8 : portalRadius;
    const companionRise = tavi ? 1.2 : 11;
    const companionFrameX = tavi ? mix(.57, .51, portrait) : .5;
    const companionFrameY = tavi ? .41 : .5;
    const arcAngle = t => portalAngle + 2 * Math.PI * mix(t, ease(t), .38);
    if (progress < taviArrival) {
      const t = (progress - portalArrival) / (taviArrival - portalArrival);
      const eye = orbitPoint(veil, arcAngle(t), portalRadius, 11);
      return flightView(eye, veil, veil, 0, veil, 200, height);
    }
    if (progress <= portalExit) {
      const t = (progress - taviArrival) / (portalExit - taviArrival);
      const drift = ease(clamp(t / .46, 0, 1));
      const aim = offset(veil, companion, drift);
      const eye = orbitPoint(aim, arcAngle(t), mix(portalRadius, companionRadius, drift), mix(11, companionRise, drift));
      const view = flightView(eye, aim, aim, 0, aim, 200, height);
      view.frameX = mix(.5, companionFrameX, drift);
      view.frameY = mix(.5, companionFrameY, drift);
      return view;
    }

    // Left is relative to travel from the ship toward the portal.
    const left = [-Math.cos(portalAngle), 0, Math.sin(portalAngle)];
    const waypoint = treeCenter.map((coordinate, i) => coordinate + left[i] * 88);
    waypoint[1] += 22;
    const southbound = [-Math.sin(portalAngle) * 1500, 0, -Math.cos(portalAngle) * 1500];
    if (progress < treePass) {
      const t = (progress - portalExit) / (treePass - portalExit);
      const leaving = orbitPoint(companion, portalAngle, companionRadius, companionRise);
      const velocity = orbitVelocity(portalAngle, companionRadius * angularSpeed);
      const eye = cruise(leaving, waypoint, velocity, southbound, progress, portalExit, treePass);
      const blend = ease(t);
      const view = flightView(eye, companion, treeCenter, blend, offset(companion, treeCenter, blend), mix(200, 315, blend), height);
      view.frameX = mix(companionFrameX, .5, blend);
      view.frameY = mix(companionFrameY, .5, blend);
      return view;
    }
    // Frame the sails and full hull opposite the video.
    const narrow = clamp((1.23 - width / height) / .78, 0, 1);
    const stacked = clamp((1.36 - width / height) / .4, 0, 1);
    const heading = Math.atan2(treeCenter[0] - shipCenter[0], treeCenter[2] - shipCenter[2]);
    const back = mix(56, 64, narrow), side = mix(-16, -5, narrow);
    const berth = [shipCenter[0] - Math.sin(heading) * back + Math.cos(heading) * side, shipCenter[1] + 7,
      shipCenter[2] - Math.cos(heading) * back - Math.sin(heading) * side];
    const arrival = .988;
    const eye = cruise(waypoint, berth, southbound, [0, 0, 0], Math.min(progress, arrival), treePass, arrival);
    const t = ease(clamp((progress - treePass) / (arrival - treePass), 0, 1));
    const aim = [treeCenter[0], treeCenter[1] - mix(24, 34, narrow) * t, treeCenter[2]];
    const view = flightView(eye, aim, aim, 0, offset(treeCenter, eye, t * .54), mix(315, 450, t), height);
    const zoom = mix(1.24, .89, narrow);
    const frameX = mix(.29, .37, narrow), frameY = mix(.43, .285 + .04 * narrow, stacked);
    view.scale *= mix(1, zoom, t);
    view.frameX = mix(.5, frameX, t);
    view.frameY = mix(.5, frameY, t);
    return view;
  }

  stoneImpact = findStoneImpact();
  const contacts = data.nodes.filter(node => node.kind !== 'debris');
  const terrain = data.nodes.filter(node => node.kind === 'debris' && node.bounds.length);
  const ship = contacts.find(node => node.kind === 'ship' || node.kind === 'prototypeShip');
  const tree = contacts.find(node => node.kind === 'WorldTree') || ship || contacts[0];
  const treeCenter = span(pointsOf(tree)).center;
  const portal = contacts.find(node => node.kind === 'finish');
  if (portal?.veil && data.flightTavi && data.models.TaviSphere) {
    // Stage Tavi beside the wall, outside both its aperture and the close orbit.
    const p = pose(-portal.dimensions[0] / 2 - 8, 1.5, -12, portal);
    const diameter = data.flightTavi.diameter * 2.1;
    const parts = [['TaviSphere', [data.flightTavi.color, '#ffedba', '#dcaa63']]];
    const batch = meshBatch(data.models, [{ p, q: portal.q, size: [diameter, diameter, diameter], parts }]);
    tavi = { p, effect: { batch, opacity: 1, gain: 1.45 } };
  }
  const scenery = terrain.filter(node => node.scenery).map(node => ({ ...node, parts: [node.scenery] }));
  const fallbackContacts = contacts.filter(node => data.prototype || data.blockout || data.squidDemo || node === tree || node === ship || node.veil);
  const departure = ship?.p || data.spawn;
  const sceneTerrain = atlas.renderer.gpu ? scenery : scenery.map(node => ({ node, distance: Math.min(
    Math.hypot(...node.p.map((value, i) => value - treeCenter[i])),
    Math.hypot(...node.p.map((value, i) => value - departure[i]))) }))
    .sort((a, b) => a.distance - b.distance).slice(0, 30).map(entry => entry.node);
  atlas.renderer.upload(meshBatch(data.models, atlas.renderer.gpu ? contacts : fallbackContacts), meshBatch(data.models, sceneTerrain));

  function draw(progress, width, height) {
    const flight = flightCamera(progress, width, height);
    const { view: from, effects, exposure = 1 } = stoneShot(flight, progress, width, height);
    if (tavi && progress >= .60 && progress <= .91) effects.push(tavi.effect);
    const view = camera(from.yaw, from.elevation, from.center, from.scale,
      width * (from.frameX ?? .5), height * (from.frameY ?? .5));
    view.distance = from.distance;
    view.perspective = 1;
    drawSky(atlas, view, width, height);
    atlas.renderer.draw(view, width, height, 1.12 * exposure, from.focus, from.range, 1, effects);
  }

  return { draw, skyColor: data.skyColor || '#150f15' };
}
