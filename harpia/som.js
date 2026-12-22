/* Som da mata. All sounds are synthesized locally after the first explicit opt-in. */
(() => {
  'use strict';
  let ctx, air, mix, enabled = false, paused = false, timer, sleep;
  let lastWeather = '', nextWeather = 0, lastThunder = -1;
  const live = new Set(), recent = new Map();
  const random = (a, b) => a + (b - a) * Math.random();

  function start(node, time, end) {
    live.add(node);
    node.onended = () => { live.delete(node); node.disconnect(); };
    // Different offsets keep overlapping layers from sounding like one sample.
    if (node.buffer) node.start(time, random(0, 1.76));
    else node.start(time);
    if (end !== undefined) node.stop(end);
  }

  function envelope(node, time, duration, peak, rise, out = mix) {
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(peak, time + duration * rise);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    node.connect(env).connect(out);
  }

  // A filtered gust with its own amplitude, sweep and attack.
  function rustle(time, duration, from, to, volume, rise = 0.2, q = 0.85, out = mix) {
    const src = ctx.createBufferSource(), band = ctx.createBiquadFilter();
    src.buffer = air;
    src.loop = true;
    src.playbackRate.value = random(0.88, 1.12);
    band.type = 'bandpass';
    band.Q.value = q;
    band.frequency.setValueAtTime(from, time);
    band.frequency.exponentialRampToValueAtTime(to, time + duration);
    src.connect(band);
    envelope(band, time, duration, volume, rise, out);
    start(src, time, time + duration + 0.01);
  }

  function call(time, duration, low, high, last, volume, out = mix, rise = .25) {
    const s = ctx.createOscillator();
    s.frequency.setValueAtTime(low, time);
    s.frequency.exponentialRampToValueAtTime(high, time + duration * 0.45);
    s.frequency.exponentialRampToValueAtTime(last, time + duration);
    envelope(s, time, duration, volume, rise, out);
    start(s, time, time + duration + 0.01);
  }

  function canopy() {
    if (!mix) return;
    const t = ctx.currentTime + 0.02;
    if (ctx.currentTime < nextWeather && ['rain','storm','fire'].includes(lastWeather)) {
      timer = setTimeout(canopy, 2300);
      return;
    }
    rustle(t, 6.4, random(290, 470), random(480, 810), 0.14, 0.48);
    rustle(t, 5.1, 1500, 1050, 0.045, 0.4);
    const pitch = random(3100, 3800);
    for (let i = 0; i < 5; i++) {
      rustle(t + 0.3 + i * 0.115, 0.085, pitch, pitch * 1.026, 0.024, 0.4, 9);
    }
    if (Math.random() < 0.27) {
      const f = random(710, 1290);
      call(t + 0.6, 0.36, f, f * 1.32, f * 1.08, 0.021);
      call(t + 0.97, 0.24, f * 1.22, f * 1.12, f * 0.75, 0.016);
    }
    timer = setTimeout(canopy, random(2150, 2900));
  }

  function sync() {
    if (!ctx) return;
    clearTimeout(sleep);
    const t = ctx.currentTime;
    if (!enabled || paused) {
      clearTimeout(timer);
      if (mix) {
        mix.gain.cancelScheduledValues(t);
        mix.gain.setTargetAtTime(0, t, 0.009);
        mix = null;
        for (const src of live) src.stop(t + 0.055);
        live.clear();
        recent.clear();
        lastWeather = ''; nextWeather = 0; lastThunder = -1;
      }
      sleep = setTimeout(() => {
        if (!mix && ctx.state === 'running') ctx.suspend().catch(() => {});
      }, 90);
      return;
    }
    ctx.resume().catch(() => {});
    if (mix) return;
    mix = ctx.createGain();
    mix.gain.value = 0.65;
    mix.connect(ctx.destination);
    canopy();
  }

  function enable(on) {
    enabled = !!on;
    if (enabled && !ctx) {
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return (enabled = false);
        ctx = new Audio();
        air = ctx.createBuffer(1, Math.round(ctx.sampleRate * 1.8), ctx.sampleRate);
        const data = air.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = random(-1, 1);
      } catch { return (enabled = false); }
    }
    sync();
    return enabled;
  }

  // Use only broad directions. An animal's exact location stays a visual puzzle.
  function sector(pan) {
    if (!Number.isFinite(pan) || Math.abs(pan) < .23 || !ctx.createStereoPanner) return mix;
    const out = ctx.createStereoPanner();
    out.pan.value = Math.sign(pan) * .54;
    out.connect(mix);
    return out;
  }

  // A short, noisy, two-part begging call, with a soft overtone.
  function chick(t) {
    const base = random(1230, 1410);
    for (const [offset, f, length] of [[0, base, .245], [.32, base*.94, .35]]) {
      call(t+offset, length, f*.81, f*1.18, f*.86, .038);
      call(t+offset, length*.91, f*1.64, f*2.37, f*1.78, .01);
      rustle(t+offset, length, f*1.32, f*1.02, .073, .32, 4);
    }
  }

  const spacing = new Map(Object.entries({
    wing: .23, rustle: .81, lock: .24, lost: .38, alarm: .59, mob: .59,
    branch: .32, nest: 2.5, low: 1.3, rush: .31, miss: .31, focus: .23
  }));

  function play(type, pan = 0) {
    if (!mix) return;
    const t = ctx.currentTime;
    if (t - (recent.get(type) ?? -Infinity) < (spacing.get(type) || .12)) return;
    recent.set(type, t);
    switch (type) {
      case 'rustle': {
        // A stem bends, a leaf brushes past and a few others spring back.
        const out = sector(pan), f = random(1800, 2900), dt = random(.125, .21);
        rustle(t, .28, 720, 386, .204, .34, .85, out);
        rustle(t+.012, .161, f, f*.6, .135, .21, 1.28, out);
        rustle(t+dt, .26, f*.69, f*1.16, .112, .36, 1.1, out);
        rustle(t+dt+.091, .12, f*1.4, f*.56, .079, .14, 1.38, out);
        break;
      }
      case 'branch': {
        const out = sector(pan), f = random(345, 478);
        rustle(t, .087, 3970, 1690, .43, .026, .83, out);
        call(t, .088, f*1.2, f, f*.62, .109, out, .042);
        rustle(t+.034, .149, 2250, 330, .42, .058, 1, out);
        call(t+.035, .17, f*.53, f*.37, f*.25, .138, out, .024);
        rustle(t+.13, .49, 2310, 710, .154, .15, .97, out);
        break;
      }
      case 'hit':
      case 'impact':
        rustle(t, .18, 1470, 335, .41, .05);
        rustle(t + .043, .27, 574, 133, .45, .04);
        call(t, .24, 138, 68, 42, .19);
        call(t + .05, .1, 395, 198, 162, .084);
        break;
      case 'alarm':
      case 'mob': {
        const out = sector(pan);
        for(let i=0;i<4;i++) {
          const delay=t+i*.115, pitch=random(1150,1650);
          call(delay,.14,pitch,pitch*1.58,pitch*.93,.045,out);
          rustle(delay,.12,pitch*2.1,pitch,.07,.15,2,out);
        }
        break;
      }
      case 'hiss':
      case 'snake':
        rustle(t,.83,4460,6190,.14,.37,1.4);
        rustle(t+.13,.62,2510,4480,.095,.36);
        break;
      case 'loss':
      case 'lose':
        call(t,.53,319,244,192,.087);
        call(t+.22,.78,188,124,79,.078);
        rustle(t+.08,1.26,1024,175,.22,.16);
        break;
      case 'low':
        call(t,.16,124,82,61,.11);
        call(t+.2,.19,111,65,55,.075);
        rustle(t,.18,385,150,.23,.088,1.7);
        rustle(t+.2,.17,355,135,.19,.083,1.7);
        break;
      case 'nest':
        chick(t);
        break;
      case 'wing':
        rustle(t, 0.36, 620, 135, 0.39, 0.31);
        rustle(t + 0.055, 0.23, 1640, 430, 0.097);
        break;
      case 'focus': rustle(t, 0.27, 330, 1610, 0.14, 0.51); break;
      case 'lock':
        // Small wood taps can repeat as the player follows a moving animal.
        rustle(t, .095, 1220, 624, .194, .064, 1.24);
        call(t, .084, 375, 338, 288, .064, mix, .047);
        break;
      case 'lost':
        rustle(t, .29, 2180, 439, .163, .124);
        rustle(t+.073, .36, 611, 181, .222, .12);
        break;
      case 'mark':
        call(t, .19, 785, 1140, 1190, .055);
        rustle(t, .196, 1070, 1990, .079, .27, 2);
        break;
      case 'dive':
        rustle(t, .56, 370, 1950, .26, .65);
        rustle(t+.15, .41, 540, 110, .32, .51);
        break;
      case 'rush':
        // The wind cuts out quickly as the feet swing forward.
        rustle(t, .176, 1550, 355, .325, .155);
        rustle(t, .122, 3550, 1320, .176, .064, 1.2);
        call(t, .097, 218, 164, 95, .087, mix, .058);
        break;
      case 'miss':
        rustle(t, .385, 1050, 266, .25, .195);
        rustle(t+.13, .28, 2250, 598, .188, .21);
        rustle(t+.25, .365, 565, 195, .36, .26);
        break;
      case 'grip':
        rustle(t, .2, 1300, 310, .32, .08);
        call(t, .147, 169, 78, 54, .145, mix, .058);
        rustle(t+.034, .088, 2370, 722, .226, .059, 1.3);
        rustle(t+.081, .243, 734, 267, .254, .27);
        break;
      case 'land':
        rustle(t, 0.36, 870, 220, 0.24, 0.08);
        call(t, 0.15, 163, 93, 58, 0.09);
        rustle(t + 0.11, 0.28, 1750, 685, 0.075);
        break;
      case 'pull':
        rustle(t, 0.18, 560, 995, 0.155, 0.47);
        rustle(t + 0.095, 0.12, 1540, 550, 0.16, 0.08);
        break;
      case 'pass':
        call(t, .38, 718, 1030, 900, .062);
        call(t+.25, .51, 1040, 1460, 1110, .043);
        rustle(t, .55, 925, 2480, .08, .43, 2.6);
        rustle(t+.29, .54, 1740, 1290, .065, .21, 2.4);
        break;
    }
  }

  // Short crossfading beds run only while gameplay is rendering, using the
  // same mute switch, lifecycle and audio context as the original cues.
  function bed(t, frequency, peak, q) {
    const src=ctx.createBufferSource(),band=ctx.createBiquadFilter(),env=ctx.createGain();
    src.buffer=air;src.loop=true;src.playbackRate.value=random(.83,1.17);
    band.type='bandpass';band.frequency.value=frequency;band.Q.value=q;
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(peak,t+.37);
    env.gain.setValueAtTime(peak,t+1.15);
    env.gain.linearRampToValueAtTime(0,t+1.59);
    src.connect(band).connect(env).connect(mix);start(src,t,t+1.61);
  }
  function weather(kind, intensity=1, wind=0, seconds=0) {
    if(!mix || intensity<=0)return;
    const t=ctx.currentTime, a=Math.min(intensity,1), strength=Math.min(1,Math.abs(wind));
    if(kind==='storm'){
      const cycle=Math.floor((seconds+6.9)/11.4);
      const q=(seconds+6.9)%11.4;
      if(q>1.26 && q<1.74 && cycle!==lastThunder) {
        lastThunder=cycle;
        rustle(t,2.32,146,61,.59*a,.14,.7);
        rustle(t+.14,1.46,238,91,.32*a,.2);
      }
    }
    if(t<nextWeather&&lastWeather===kind)return;
    nextWeather=t+1.15;lastWeather=kind;
    if(kind==='wind'||kind==='storm'){
      const peak=(.17+.23*strength)*a;
      bed(t,210+113*strength,peak,.88);
      rustle(t,.94+strength,370,640,.12*a*strength,.54,2.4);
    }
    if(kind==='rain'||kind==='storm'){
      bed(t,4100,.107*a,.72);
      bed(t,1010,.119*a,.69);
      for(let i=0;i<7;i++){
        const f=random(1150,3510), hit=t+random(.02,1.13);
        rustle(hit,random(.04,.12),f,f*.75,.068*a,.06,2.6);
      }
    }
    if(kind==='fire'){
      bed(t,472,.23*a,.78);
      bed(t,2810,.06*a,.87);
      for(let i=0;i<5;i++){
        const hit=t+random(.05,1.1);
        rustle(hit,random(.026,.092),random(1900,5100),491,random(.05,.16)*a,.06,.8);
      }
    }
  }
  window.MataSom = Object.freeze({weather});
  window.ForestAudio = Object.freeze({enable, pause(value) { paused = !!value; sync(); }, play});
})();
