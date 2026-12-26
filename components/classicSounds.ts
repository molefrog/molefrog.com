import type { SoundName } from "cuelume";
import { THEMES } from "cuelume/themes";

// Adapted from Cuelume 0.2.2 (MIT, see notice below). Its old cue names
// are aliases in 0.2.10, so keep the original timbres on the new engine.
// Frequencies are in Hz and envelope times are in seconds.
const tone = (frequency: number, attack: number, decay: number, peak: number, offset = 0) =>
  ({ kind: "tone", waveform: "sine", frequency, attack, decay, peak, offset } as const);

const noise = (
  filterType: "lowpass" | "bandpass",
  filterFrequency: number,
  filterQ: number,
  attack: number,
  decay: number,
  peak: number,
  offset = 0,
) => ({ kind: "noise", filterType, filterFrequency, filterQ, attack, decay, peak, offset } as const);

// Two faint repeats approximate the old delay send without a second audio graph.
const shimmer = (layers: ReturnType<typeof tone>[], delay: number, wet: number) =>
  layers.flatMap((layer) => [
    layer,
    { ...layer, offset: layer.offset + delay, peak: layer.peak * wet },
    { ...layer, offset: layer.offset + 2 * delay, peak: layer.peak * wet * 0.24 },
  ]);

type Layer = ReturnType<typeof tone | typeof noise> & { glideTo?: number; glideTime?: number };
type Cue = { masterGain: number; layers: Layer[]; release?: Layer[] };

const classic = {
  // A muted press with a brighter, springy release.
  tap: {
    masterGain: 0.37,
    layers: [noise("bandpass", 1700, 1.4, 0.001, 0.02, 0.12)],
    release: [
      noise("bandpass", 4600, 1.8, 0.001, 0.016, 0.12),
      tone(3200, 0.001, 0.06, 0.02, 0.006),
    ],
  },
  // One short tick when choosing a link.
  select: {
    masterGain: 0.36,
    layers: [noise("bandpass", 5400, 1.8, 0.001, 0.018, 0.14), tone(2600, 0.001, 0.015, 0.018)],
  },
  // A paper flick ending in a tiny glass tick.
  navigate: {
    masterGain: 0.35,
    layers: [
      noise("lowpass", 1800, 0.7, 0.002, 0.08, 0.11),
      noise("bandpass", 4200, 1.2, 0.002, 0.065, 0.08, 0.04),
      tone(2400, 0.001, 0.054, 0.02, 0.075),
    ],
  },
  // A breath with a falling note for reveals.
  open: {
    masterGain: 0.45,
    layers: [
      noise("lowpass", 1600, 0.7, 0.01, 0.13, 0.04, 0.015),
      { ...tone(880, 0.005, 0.16, 0.025, 0.015), glideTo: 660, glideTime: 0.14 },
    ],
  },
  // The logo's droplet and the credit's two-note chime.
  close: {
    masterGain: 0.35,
    layers: shimmer([tone(1200, 0.004, 0.21, 0.075)], 0.09, 0.15).map((layer) => ({
      ...layer,
      glideTo: 550,
      glideTime: 0.14,
    })),
  },
  ready: {
    masterGain: 0.33,
    layers: shimmer(
      [tone(1046.5, 0.004, 0.22, 0.09), tone(1568, 0.004, 0.26, 0.08, 0.09)],
      0.12,
      0.18,
    ),
  },
} satisfies Partial<Record<SoundName, Cue>>;

// The pinned release exposes its theme table but has no registration API.
// Scope the replacement to the root binding and leave the stock recipes intact.
export function installClassicSounds() {
  const original = THEMES.default;
  THEMES.default = Object.assign({}, original, classic);
  return () => {
    THEMES.default = original;
  };
}

/*!
 * MIT License
 *
 * Copyright (c) 2026 Daniel Belyi
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
