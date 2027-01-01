// This silent fast-start MP4 has one contiguous AVC track, six frames per
// keyframe group and no reordered pictures. Read its index from the first block.
function indexTrack(bytes, count) {
  const view = new DataView(bytes.buffer);
  function box(name) {
    const type = new TextEncoder().encode(name);
    for (let i = 4; i < 16384; i++) {
      if (type.every((byte, j) => bytes[i + j] === byte)) return i + 4;
    }
    throw new Error('Missing ' + name);
  }
  const avc = box('avcC');
  const sizes = box('stsz');
  if (view.getUint32(sizes + 8) !== count) throw new Error('Frame count changed');
  const offsets = [box('mdat')];
  for (let i = 0; i < count; i++) {
    offsets.push(offsets[i] + view.getUint32(sizes + 12 + 4 * i));
  }
  const description = bytes.slice(avc, avc + view.getUint32(avc - 8) - 8);
  const profile = [...description.slice(1, 4)].map(n => n.toString(16).padStart(2, '0')).join('');
  return { offsets, config: { codec: 'avc1.' + profile, description, optimizeForLatency: true } };
}

export function openFrames(url, count, fps, draw, fallback) {
  const size = 2 ** 21;
  const group = 6;
  const blocks = new Map();
  const frames = new Map();
  let track, decoder, wanted, busy = false, stopped = false;

  async function read(start) {
    const response = await fetch(url, { headers: { Range: `bytes=${start}-${start + size - 1}` } });
    if (!response.ok) throw new Error('Media unavailable');
    const data = new Uint8Array(await response.arrayBuffer());
    if (response.status === 200) {
      // A simple static server may ignore Range and return the whole file.
      for (let i = 0; i < data.length; i += size) {
        blocks.set(i / size, Promise.resolve(data.subarray(i, i + size)));
      }
    }
    return data.subarray(0, size);
  }

  function block(i) {
    if (!blocks.has(i)) blocks.set(i, read(i * size));
    return blocks.get(i);
  }

  function release() {
    for (const frame of frames.values()) frame.close();
    frames.clear();
  }

  function fail() {
    if (stopped) return;
    stopped = true;
    release();
    if (decoder && decoder.state !== 'closed') decoder.close();
    fallback();
  }

  async function decode() {
    busy = true;
    try {
      if (!track) {
        track = indexTrack(await block(0), count);
        decoder = new VideoDecoder({
          output(frame) { frames.set(Math.round(frame.timestamp * fps / 1e6), frame); },
          error: fail
        });
        decoder.configure(track.config);
      }
      const { offsets } = track;
      while (!stopped && !frames.has(wanted)) {
        const first = wanted - wanted % group;
        const end = Math.min(count, first + group);
        const lo = Math.floor(offsets[first] / size);
        const hi = Math.floor((offsets[end] - 1) / size);
        const data = await Promise.all([block(lo), block(hi)]);
        if (wanted < first || wanted >= end) continue;
        if ((hi + 1) * size < offsets[count]) {
          block(hi + 1).catch(() => blocks.delete(hi + 1));
        }
        release();
        for (let i = first; i < end; i++) {
          const a = offsets[i] - lo * size;
          const b = offsets[i + 1] - lo * size;
          let sample;
          if (b <= size) sample = data[0].subarray(a, b);
          else if (a >= size) sample = data[1].subarray(a - size, b - size);
          else {
            sample = new Uint8Array(b - a);
            sample.set(data[0].subarray(a));
            sample.set(data[1].subarray(0, b - size), size - a);
          }
          decoder.decode(new EncodedVideoChunk({
            type: i === first ? 'key' : 'delta', timestamp: Math.round(i * 1e6 / fps), data: sample
          }));
        }
        await decoder.flush();
        if (frames.size !== end - first) throw new Error('Incomplete frame group');
        // Present progress during a fast flick even when the target moved.
        const nearest = Math.max(first, Math.min(end - 1, wanted));
        draw(frames.get(nearest), nearest);
      }
    } catch {
      fail();
    } finally {
      busy = false;
    }
  }

  return index => {
    wanted = index;
    if (frames.has(index)) draw(frames.get(index), index);
    else if (!busy) decode();
  };
}
