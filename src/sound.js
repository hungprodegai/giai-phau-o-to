// TIẾNG MÁY tự tổng hợp: bốn tiếng nổ mỗi chu kỳ dội trong ống xả. Ghi sẵn ở năm mức vòng quay rồi trộn hai mức gần nhất,
// nhờ vậy máy chạy nhanh thì tiếng nổ dồn dập hơn, chứ không bị kéo cao thành tiếng rít
const BASE = [850, 1450, 2400, 3700, 5200], RING = [[70, 0.8, 36], [126, 0.9, 58], [218, 0.95, 84], [356, 0.8, 120], [585, 0.6, 170], [940, 0.36, 250], [1520, 0.18, 360]]; // [tần số vang (Hz), độ to, độ tắt]
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export class Sound {
  toggle(on) {
    this.on = on; if (on && !this.ac) { try { this.make(); } catch { this.on = false; return false; } } if (!this.ac) return true;
    clearTimeout(this.zz); if (on) this.ac.resume(); else this.zz = setTimeout(() => { if (!this.on) this.ac.suspend(); }, 500); this.last = null; this.set(this.rpm ?? 0, this.thr ?? 0, 0); return true;
  }
  /** chuyển sang thẻ khác thì nghỉ, quay lại thì kêu tiếp */
  rest(hidden) { if (!this.ac) return; if (hidden) this.ac.suspend(); else if (this.on) this.ac.resume(); }
  make() {
    const ac = this.ac = new (window.AudioContext || window.webkitAudioContext)(), f = this.f = ac.createBiquadFilter(), g = this.g = ac.createGain(); f.type = 'lowpass'; f.Q.value = 0.4; f.frequency.value = 900; g.gain.value = 0; f.connect(g).connect(ac.destination);
    const t0 = ac.currentTime + 0.05, r = clamp(this.rpm ?? 850, 170, 6000); this.v = BASE.map((b) => { const { buf, rpm } = loop(ac, b), src = ac.createBufferSource(), k = ac.createGain(); src.buffer = buf; src.loop = true; src.playbackRate.value = r / rpm; k.gain.value = 0; src.connect(k).connect(f); src.start(t0); return { src, k, rpm }; }); // cùng bắt đầu một lúc để các tiếng nổ luôn trùng nhau
  }
  /** rpm: vòng quay, thr: độ mở bướm ga, load: đang tăng tốc nhiều hay ít */
  set(rpm, thr, load = 0) {
    this.rpm = rpm; this.thr = thr; if (!this.ac) return; const key = [Math.round(rpm / 4), Math.round(thr * 50), Math.round(load * 20), this.on].join(); if (key === this.last) return; this.last = key;
    const t = this.ac.currentTime, to = (p, v, k) => p.setTargetAtTime(v, t, k), r = Math.max(170, rpm), V = this.v; let i = 0; while (i < V.length - 2 && r > V[i + 1].rpm) i++; const x = clamp(Math.log(r / V[i].rpm) / Math.log(V[i + 1].rpm / V[i].rpm), 0, 1);
    V.forEach((v, j) => { to(v.src.playbackRate, r / v.rpm, 0.05); to(v.k.gain, j === i ? 1 - x : j === i + 1 ? x : 0, 0.05); });
    to(this.f.frequency, 700 + rpm * 0.5 + load * 1200, 0.08); to(this.g.gain, this.on ? clamp(rpm / 500, 0, 1) * (0.5 + thr * 0.3 + load * 0.12) : 0, 0.06);
  }
}

/** một vòng lặp gồm nhiều chu kỳ máy ở số vòng quay b */
export function loop(ac, b) {
  const sr = ac.sampleRate, cyc = Math.round(sr * 120 / b), n = Math.ceil(1.7 * b / 120), N = cyc * n, buf = ac.createBuffer(1, N, sr), d = buf.getChannelData(0), rnd = () => Math.random() * 2 - 1, amp = [1, 0.84, 0.94, 0.8];
  const L = Math.round(sr * 0.17), ring = new Float32Array(L); for (let i = 0; i < L; i++) { const t = i / sr; let v = 0; for (const [f, a, k] of RING) v += a * Math.exp(-t * k) * Math.sin(6.2832 * f * t); ring[i] = v * (1 - Math.exp(-t * 900)); }
  const add = (s, len, fn) => { for (let i = 0; i < len; i++) d[(((s + i) % N) + N) % N] += fn(i); };
  for (let c = 0; c < n * 4; c++) { // tiếng nổ và hơi xả
    const s = Math.round((c + rnd() * 0.012) * cyc / 4), A = amp[c % 4] * (1 + rnd() * 0.07); let lp = 0; add(s, L, (i) => { lp += (rnd() - lp) * 0.22; return A * (ring[i] + 0.55 * lp * Math.exp(-i / sr * 75)); });
  }
  for (let c = 0; c < n * 8; c++) { const s = Math.round((c + 0.3 + rnd() * 0.05) * cyc / 8), A = 0.05 * (1 + rnd() * 0.5), f = 2300 + rnd() * 500; add(s, Math.round(sr * 0.006), (i) => A * Math.exp(-i / sr * 700) * Math.sin(6.2832 * f * i / sr)); } // xu-páp gõ lách tách
  let m = 0, q = 0; for (const v of d) m += v / N; for (const v of d) q += (v - m) ** 2 / N; const k = 0.62 / Math.sqrt(q); for (let i = 0; i < N; i++) d[i] = Math.tanh((d[i] - m) * k); // ép nhẹ cho tiếng gằn, thêm bội âm
  // cân độ to theo phần trên 200 Hz, là phần loa máy tính xách tay và điện thoại phát được
  let l1 = 0, l2 = 0, h = 0, e = 0; const c = 1 - Math.exp(-6.2832 * 200 / sr); for (let j = 0; j < 2; j++) { h = e = 0; for (const x of d) { l1 += (x - l1) * c; const y = x - l1; l2 += (y - l2) * c; h += (y - l2) ** 2 / N; e += x * x / N; } } const g = Math.min(0.13 / Math.sqrt(h), 0.27 / Math.sqrt(e)); for (let i = 0; i < N; i++) d[i] *= g; return { buf, rpm: sr * 120 / cyc };
}
