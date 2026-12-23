// Vira-Lata da Virada · trilha em Web Audio e amostras de voz canina. Consulte creditos-de-audio.md.
(() => {
  'use strict';
  let ac, master, waves, shaker, fx, band, timer, cursor = 0, next = 0;
  let enabled = true, playing = false, quiet = false;
  let stage = 0;
  // PCM mono, pré-carregado para o primeiro toque não esperar a rede.
  let nextBark=0,decoded={}
  const samples={}
  function voice(key,rate=1,volume=.84){
    if(!samples[key]||!fx||!enabled||quiet)return false
    const s=ac.createBufferSource(),v=ac.createGain()
    s.buffer=samples[key];s.playbackRate.value=rate;v.gain.value=volume
    s.connect(v);v.connect(fx);s.start();return true
  }
  const files=['latido1','latido2','latido3','filhote'].map(key=>{
    return fetch(key+'.wav').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null).then(data=>({key,data}))
  })
  function loadSamples(){
    for(const f of files)f.then(({key,data})=>{
      if(data)decoded[key]=ac.decodeAudioData(data.slice(0)).then(buf=>{samples[key]=buf}).catch(()=>{})
    })
  }
  function animal(key,rate,volume=.84){
    if(voice(key,rate,volume))return
    const current=ac,t=ac.currentTime
    Promise.all(files).then(()=>decoded[key]).then(()=>{
      if(current===ac&&current.currentTime-t<.55&&!voice(key,rate,volume)&&key!=='filhote'){
       voice('latido1',rate,volume)
      }
    })
  }
  const hz = note => 440 * 2 ** ((note - 69) / 12);
  const bus = level => {
    const b = ac.createGain();
    b.gain.value = level;
    b.connect(master);
    return b;
  };
  function retire(b) {
    if (!b) return;
    const t = ac.currentTime;
    b.gain.setValueAtTime(b.gain.value, t);
    b.gain.linearRampToValueAtTime(0, t + .026);
    setTimeout(() => b.disconnect(), 65);
  }
  function sync() {
    if (!ac||!master) return;
    master.gain.value=quiet?0:1;
    if (quiet) {
      // Silêncio absoluto, inclusive notas e amostras que já estavam tocando.
      if (band) {clearInterval(timer);band.disconnect();band=null;}
      if (fx) {fx.disconnect();fx=null;}
      return;
    }
    if (enabled && !fx) fx = bus(.56);
    if (!enabled && fx) { retire(fx); fx = null; }
    if (enabled && playing) {
      if (band) return;
      band = bus(.40);
      cursor = 0;
      next = ac.currentTime + .03;
      schedule();
      timer = setInterval(schedule, 50);
    } else if (band) {
      clearInterval(timer);
      retire(band);
      band = null;
    }
  }
  function unlock() {
    try {
      if (!ac) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        ac = new Audio();master=ac.createGain();master.gain.value=quiet?0:1;master.connect(ac.destination);loadSamples();
        const wave = (...harmonics) => ac.createPeriodicWave(
          new Float32Array(harmonics.length + 1), new Float32Array([0, ...harmonics]));
        waves = {
          reed: wave(1, .26, .32, .055, .115, .03, .038),
          pick: wave(1, .38, .16, .07, .032),
          bass: wave(1, .3, .1),
          flute: wave(1, .075, .16, .01, .025),
          brass: wave(1, .59, .267, .18, .095),
          bell: wave(1, .074, .021, .18, .011, .055),
          pad: wave(1, .15, .09, .035),
          pup: wave(1, .48, .37, .25, .20, .12, .06)
        };
        shaker = ac.createBuffer(1, Math.ceil(ac.sampleRate * .07), ac.sampleRate);
        const noise = shaker.getChannelData(0);
        let last = 0;
        for (let i = 0; i < noise.length; i++) {
          const n = Math.random() - .5;
          noise[i] = n - last;
          last = n;
        }
      }
      if (ac.state !== 'running') ac.resume().catch(() => {});
      sync();
    } catch (_) {
      // Sem áudio no navegador, a partida continua normalmente.
      if (!waves || !shaker) ac = null;
    }
  }

  // Envelopes suaves, inclusive nas mudanças de tom e nas pausas.
  function note(out, t, wave, pitch, duration, volume, endPitch = pitch, hold = .26) {
    const src = ac.createOscillator(), env = ac.createGain();
    if (waves[wave]) src.setPeriodicWave(waves[wave]);
    else src.type = wave;
    src.frequency.setValueAtTime(pitch, t);
    if (pitch !== endPitch) src.frequency.exponentialRampToValueAtTime(endPitch, t + duration * .81);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(volume, t + Math.min(.008, duration * .12));
    env.gain.linearRampToValueAtTime(volume * .68, t + duration * hold);
    env.gain.exponentialRampToValueAtTime(.00008, t + duration);
    src.connect(env);
    env.connect(out);
    src.start(t);
    src.stop(t + duration + .002);
  }

  // Harmonia por compasso. Cada frase indica semicolcheia, nota MIDI e duração.
  const chords = {
    C: [36, 55, 64, 69], A: [33, 55, 60, 64], D: [38, 57, 60, 65],
    G: [31, 59, 62, 65], F: [41, 57, 60, 64], E: [40, 55, 59, 62],
    V: [33, 55, 61, 64], B: [35, 55, 62, 65],
    X: [40, 56, 59, 62], S: [31, 55, 59, 64],
    T: [41, 57, 60, 65]
  };
  const bars = [
    ['C', [[0,64,2],[3,67,2],[6,69,3],[10,67,2],[12,64,1],[14,62,2]]],
    ['A', [[0,60,4],[6,64,2],[9,67,4],[14,64,2]]],
    ['D', [[0,65,2],[3,69,2],[6,72,4],[11,71,2],[14,69,2]]],
    ['G', [[0,67,5],[8,62,2],[11,65,2],[14,67,2]]],
    ['C', [[0,64,2],[3,67,2],[6,69,3],[10,67,2],[12,64,2],[14,67,2]]],
    ['A', [[0,72,4],[6,71,2],[9,69,4],[14,67,2]]],
    ['D', [[0,65,3],[4,69,2],[6,67,3],[10,65,2],[12,62,2],[14,59,2]],'G'],
    ['C', [[0,60,6],[11,64,2],[14,67,2]]],
    ['F', [[0,69,4],[6,72,4],[11,69,2],[14,65,2]]],
    ['E', [[0,67,4],[6,71,4],[11,67,2],[14,64,2]]],
    ['D', [[0,65,3],[4,64,2],[6,62,3],[10,61,2],[12,64,2],[14,67,2]],'V'],
    ['D', [[0,65,5],[8,62,3],[12,65,2],[14,67,2]],'G'],
    ['C', [[0,64,2],[3,67,2],[6,69,3],[10,67,2],[12,64,1],[14,62,2]]],
    ['B', [[0,59,4],[6,62,2],[9,64,3],[12,67,2],[14,69,2]],'A'],
    ['D', [[0,72,3],[4,69,2],[6,65,2],[8,67,3],[12,62,2],[14,59,2]],'G'],
    ['C', [[0,60,6],[7,55,2],[10,60,4]]]
  ];
  // Partituras compactas. Cada compasso traz acorde, posições das notas
  // em base 16, alturas MIDI e, opcionalmente, o acorde da segunda metade.
  const arrange = rows => rows.map(([chord, beats, pitches, change]) => {
    const phrase = Array.from(beats, c => parseInt(c,16));
    return [chord, phrase.map((beat, k) => [beat, pitches[k], Math.min(5, (phrase[k+1] ?? 16) - beat)]), change];
  });
  const feira = arrange([
    ['C','023679ce',[67,69,72,72,74,76,72,69]],
    ['T','0368be',[69,72,77,76,72,69]],
    ['C','024679ce',[67,64,67,72,69,67,64,60]],
    ['G','03689be',[62,65,67,71,72,71,67]],
    ['C','034679bd',[72,74,76,79,76,74,72,67]],
    ['V','03689be',[69,73,76,79,76,73,69]],
    ['D','03689bd',[65,69,74,74,71,67,65],'G'],
    ['C','0246ad',[64,62,60,64,67,64]]
  ]);
  const pantanal = arrange([
    ['F','0369',[69,72,76,72]],
    ['E','02469',[71,72,71,67,64]],
    ['D','0368a',[65,69,72,74,69]],
    ['S','02469',[67,69,67,64,62]],
    ['F','0369',[60,65,69,72]],
    ['A','02569',[76,72,69,67,64]],
    ['D','0368a',[65,69,71,69,67],'G'],
    ['C','026a',[64,62,60,67]]
  ]);
  const galerias = arrange([
    ['A','036ad',[57,64,72,71,64]],
    ['E','258be',[59,64,67,62,59]],
    ['T','036ad',[57,65,72,69,65]],
    ['X','25abe',[64,68,71,68,64]],
    ['A','0368b',[69,72,76,72,69]],
    ['C','25abe',[67,64,60,64,67]],
    ['D','036ad',[65,62,57,62,65]],
    ['X','0258ad',[64,68,71,76,71,68]]
  ]);
  const futebol = arrange([
    ['C','02348ce',[67,67,67,72,72,72,74]],
    ['G','02348ce',[71,71,71,67,67,62,65]],
    ['C','03468ac',[64,67,67,72,76,74,72]],
    ['T','02348ad',[69,69,69,72,69,67,65]],
    ['C','02348ce',[67,67,67,72,72,72,76]],
    ['A','03468ce',[76,72,72,69,69,64,67]],
    ['D','02468ac',[69,69,72,74,71,69,67],'G'],
    ['C','048ce',[72,67,72,64,67]]
  ]);
  const parque = arrange([
    ['C','0248a',[64,67,72,76,74]],
    ['T','0248a',[72,69,65,69,72]],
    ['C','02468a',[67,69,67,64,67,72]],
    ['G','048a',[71,74,67,65]],
    ['C','0248a',[64,67,72,76,79]],
    ['V','0248a',[76,73,69,73,76]],
    ['D','02468a',[74,72,69,71,69,67],'G'],
    ['C','048a',[72,67,64,62]]
  ]);
  const praia = arrange([
    ['C','368be',[64,67,69,67,64]],
    ['A','0269d',[60,64,67,64,60]],
    ['D','368be',[62,65,69,72,69]],
    ['G','036ae',[71,69,67,65,62]],
    ['F','368be',[65,69,72,76,72]],
    ['E','0369d',[71,67,64,62,59]],
    ['D','0369be',[62,65,69,67,65,62],'G'],
    ['C','026ad',[64,62,60,64,67]]
  ]);
  const palco = arrange([
    ['C','02468bce',[72,67,72,67,76,74,72,67]],
    ['G','02468ace',[71,67,71,67,74,71,67,65]],
    ['A','02468bce',[69,64,69,64,72,74,76,72]],
    ['T','0368ac',[77,76,72,69,67,65]],
    ['C','02468bce',[72,67,72,76,79,76,74,72]],
    ['A','02468ace',[76,72,69,72,76,72,69,67]],
    ['T','02468ace',[65,69,72,69,74,71,67,62],'G'],
    ['C','0368ce',[64,67,69,72,76,79]]
  ]);
  const bar = arrange([
    ['A','0369e',[64,69,72,69,64]],
    ['D','0369e',[65,69,74,69,65]],
    ['A','036ad',[64,69,72,76,72]],
    ['X','2459e',[71,69,68,64,62]],
    ['A','0369e',[60,64,69,72,69]],
    ['T','0369e',[65,69,72,69,65]],
    ['D','036ad',[62,65,69,72,69]],
    ['X','0258be',[68,71,76,71,68,64]]
  ]);
  // BPM em semínimas. O Pantanal pulsa em 6/8 e o parque em 3/4.
  // Os padrões rítmicos controlam o baixo, a percussão e as respostas harmônicas.
  const scores = [
    [126,16, 0, bars,     'reed',  'pick',   '068e',  '4c',   '02468ace', '037ad','25ae', .009],
    [138,16, 2, feira,    'reed',  'brass',  '038b',  '4c',   '0234678abcef','036be','257ad',.012],
    [94, 12, 0, pantanal, 'flute', 'bell',   '069',   '39',   '02468a', '358a','259', .004],
    [108,16,-2, galerias, 'bell',  'pad',    '069',   '4c',   '26ae', '3be','6ad', .014],
    [142,16, 3, futebol,  'brass', 'reed',   '0478c', '34bc', '024678acef','26ae','26ae',.002],
    [130,12, 0, parque,   'bell',  'reed',   '0',     '48',   '026a', '48','48', .001],
    [103,16, 0, praia,    'pick',  'flute',  '06a',   '4c',   '0268ae', '27ad','369e', .015],
    [144,16, 2, palco,    'reed',  'brass',  '02468ace','4c', '26ae', '36ae','27ae', .001],
    [116,16,-2, bar,      'pick',  'bell',   '06ae',  '4c',   '268e', '3be','36ae',.012]
  ];
  function noise(out, t, rate, gain, length) {
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = shaker;
    s.playbackRate.value = rate;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + length);
    s.connect(g);
    g.connect(out);
    s.start(t);
  }
  function rhythm(t, index) {
    const [bpm, size, transpose, song, lead, alternate, bass, snare, hat, odd, even] = scores[stage];
    const step = 15 / bpm, i = index % size, barIndex = Math.floor(index / size);
    const [key, line, turn] = song[barIndex % song.length];
    const [root, ...tones] = chords[i >= size / 2 && turn ? turn : key];
    const reply = barIndex % 8 >= 4;
    const on = mask => mask.includes(i.toString(16));
    const soft = stage === 2 || stage === 3 || stage === 8;
    const first = i === 0 || i === size / 2;
    if (on(hat)) noise(band, t, i%4===2?1.08 : .87, soft ? .015:i%4===2 ? .034 : .018, .062);
    if (on(bass)) {
      if (stage !== 7 || i%4===0) note(band,t,'sine',stage===4?151:136,.134,first ? .099 : .062,53);
      const low = root + transpose + (first?0:(stage===7 && i%4===2?12:7));
      note(band,t,'bass',hz(low),first ? .33 : .17,stage===7 ? .092 : .108);
    }
    if (on(snare)) {
      note(band,t,'triangle',soft?345:485,.079,soft ? .028 : .048,soft?256:345);
      if (stage === 4 || stage === 7) noise(band,t,.55,.091,.088);
      else note(band,t,'sine',900,.041,.021,760);
    }
    if (on(barIndex%2 ? even : odd)) {
      tones.forEach((n,k)=>note(band,t+k*(stage===2 ? .022 : .006),soft?'pad':'pick',
        hz(n+transpose),soft ? .29 : .145,soft ? .021 : .031));
    }
    for (const [beat,n,len] of line) {
      if (beat !== i) continue;
      const color = reply ? alternate : lead, pitch = hz(n+transpose);
      const span = Math.min(len,size-i)*step;
      note(band,t,color,pitch,span*(soft?1.16 : .96),soft ? .077 : .093,pitch,.6);
      if (stage===3 || stage===8)
        note(band,t+2*step,'sine',pitch,.19,.023);
      else if ((reply || stage===4) && len>=3)
        note(band,t+.012,'sine',pitch*2,.23,.026);
    }
  }
  function schedule() {
    if (!band) return;
    const now = ac.currentTime;
    const [bpm, size, , song] = scores[stage], swing = scores[stage][11];
    if (next < now - .05) next = now + .012;
    while (next < now + .155) {
      rhythm(next + (cursor%2 ? swing : 0), cursor);
      next += 15 / bpm;
      cursor = (cursor + 1) % (song.length * size);
    }
  }
  function theme(value) {
    const id = Number.isInteger(value) && scores[value] ? value : 0;
    if (stage === id) return;
    stage = id;
    if (band) {
      clearInterval(timer);
      retire(band);
      band = null;
    }
    sync();
  }

  function play(name) {
    if (!enabled || quiet || !ac || !fx || ac.state === 'closed') return;
    const t = ac.currentTime + .005;
    const glide = (wave, from, to, duration, amp = .13, delay = 0) =>
      note(fx, t + delay, wave, from, duration, amp, to, .42);
    const tune = (notes, gap = .085, wave = 'pick', amp = .135) =>
      notes.forEach((m, i) => note(fx, t + gap * i, wave, hz(m), gap * (i === notes.length-1 ? 3.5 : 1.65), amp));
    switch (name) {
      case 'siren':
        glide('sine',375,563,.215,.066);
        glide('sine',563,375,.22,.057,.177);
        break;
      case 'net':
        noise(fx,t,.42,.102,.132);
        noise(fx,t+.033,.61,.094,.107);
        glide('triangle',480,185,.17,.057);
        break;
      case 'splash':
        noise(fx,t,.30,.13,.199);
        for (let i=0;i<4;i++) glide('sine',118+53*i,214+90*i,.125,.075,.068*i);
        break;
      case 'goal':
        tune([67,72,76,79,84],.092,'brass',.119);
        tune([55,60,64,67,72],.092,'triangle',.099);
        for (const d of [.02,.18,.33]) noise(fx,t+d,.39,.096,.15);
        break;
      case 'growl':
        for (let i=0;i<4;i++) glide('pup',135-i*6,95-i*5,.127,.082,i*.059);
        break;
      case 'miss':
        tune([69,65,62],.082,'triangle',.092);
        break;
      case 'reload':
        noise(fx,t,1.12,.095,.045);
        tune([72,79],.065,'bell',.077);
        break;
      case 'click': glide('triangle', 660, 850, .098); break;
      case 'jump': glide('triangle', 290, 780, .237, .145); break;
      case 'collect': tune([76,83], .063, 'sine'); break;
      case 'launch': glide('sine', 390, 1180, .31, .115); glide('triangle', 305, 760, .23, .067, .04); break;
      case 'pop': glide('sine', 530, 172, .115, .148); tune([79,84,88], .038, 'sine', .076); break;
      case 'pet': tune([72,76,79,84], .073, 'sine'); break;
      case 'hit': glide('bass', 233, 93, .23); glide('triangle', 197, 143, .195, .075, .096); break;
      case 'lose': tune([67,64,62,59,60], .17, 'reed'); break;
      case 'win': tune([60,64,67,72,69,72,76,79,84], .115, 'reed'); tune([48,55,53,55,60], .23, 'triangle', .107); break;
      case 'moto': glide('pup', 75, 171, .33, .088); glide('pup', 102, 220, .43, .075, .22); break;
      case 'level': tune([67,72,76,79], .098); break;
      case 'bark': {
        const k='latido'+((nextBark++%3)+1),rate=.975+Math.random()*.053;
        animal(k,rate)
        break;
      }
      case 'whine': animal('filhote',.96+.08*Math.random(),.68);break;
      case 'punch':
        noise(fx,t,.51,.33,.126);glide('sine',202,47,.163,.42);glide('triangle',340,69,.08,.16);break;
      case 'swing': noise(fx,t,.29,.121,.14);break;
      case 'block': glide('triangle',108,61,.128,.22);noise(fx,t,.35,.089,.09);break;
      case 'gong': for(const n of [541,809,1129])glide('sine',n,n*.996,.54,.081);break;
    }
  }
  window.Som = {
    unlock, theme,
    enable(value) { enabled = !!value; sync(); },
    quiet(value) { quiet = !!value; sync(); },
    music(value) { playing = !!value; sync(); },
    play
  };
})();
