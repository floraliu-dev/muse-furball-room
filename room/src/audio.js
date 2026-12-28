// audio.js -- part of Muse Furball Room (English template).
// Each install* function receives the shared context object (ctx)
// created in main.js; cross-module state lives on ctx so the modules
// can be read and edited independently. Installers run in the order
// main.js calls them, which matches the original single-file page.

// WebAudio-generated background music and state sound effects (no audio files).
//
// Mixing design (ONE fixed background track, gentle SFX):
// - A single scheduler (one interval) schedules bars for the one
//   background track only. Activities never switch, restart or
//   crossfade the music -- it simply keeps playing; only its level
//   dips slightly for sleep, and SFX duck it briefly (below).
// - SFX duck the music: continuous activity sounds (TV, simmer,
//   breathing) hold the music ~25-35% lower, and one-shot sounds
//   (bubbles, keyboard, page turns) dip it briefly, then it recovers.
// - Every SFX has a soft attack/release envelope and a calibrated
//   level, so nothing pops in abruptly.
// - The master chain ends in a DynamicsCompressor acting as a gentle
//   limiter, so music + SFX peaks cannot clip.
export function installAudio(ctx) {
/* ============ WebAudio: generated lo-fi music + state SFX ============ */
ctx.AudioEngine=(function(){
  var actx=null,master,comp,musicLevel,duckGain,sfxGain,noiseBuf;
  var musicOn=true,sfxOn=true,started=false,bar=0,nextBarTime=0;
  var userOff=false; /* user toggled sound off: touches must not restart it */
  var volume=0.9,onState=null,silentEl=null;
  var loops={}; /* name -> {gain} continuous noise loops */
  var CROSSFADE=1.8; /* seconds, old track out / new track in */
  var generation=0; /* bumped on every track switch; stale bars die */
  var trackKey=null; /* identity of the track currently scheduled */
  var trackBus=null; /* gain bus of the current track */
  var fadingBuses=[]; /* buses on their way out (max 1 kept) */
  var baseDuck=1; /* steady duck from continuous activity sounds */
  var typingGain=null; /* keyboard bus: muted the moment work ends */
  var typeNextAt=0,typeBurstLeft=0,typeClicks=0,typeLastAt=0;
  /* iOS: a playing <audio> element moves the session out of the
     ring/silent-switch category so WebAudio is actually audible */
  function playSilent(){
    if(silentEl){silentEl.play().catch(function(){});return;}
    try{
      var sr=8000,n=sr/2,buf=new ArrayBuffer(44+n*2),v=new DataView(buf);
      function ws(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));}
      ws(0,'RIFF');v.setUint32(4,36+n*2,true);ws(8,'WAVEfmt ');
      v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
      v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);
      v.setUint16(32,2,true);v.setUint16(34,16,true);
      ws(36,'data');v.setUint32(40,n*2,true);
      silentEl=new Audio(URL.createObjectURL(new Blob([buf],{type:'audio/wav'})));
      silentEl.loop=true;silentEl.setAttribute('playsinline','');
      silentEl.play().catch(function(){});
    }catch(e){}
  }
  function chime(){
    if(!actx)return;
    var t=actx.currentTime;
    [659.25,987.77].forEach(function(f,i){
      var o=actx.createOscillator(),g=actx.createGain();
      o.type='sine';o.frequency.value=f;
      g.gain.setValueAtTime(0,t+i*0.14);
      g.gain.linearRampToValueAtTime(0.16,t+i*0.14+0.05);
      g.gain.exponentialRampToValueAtTime(0.0001,t+i*0.14+0.7);
      o.connect(g);g.connect(master);o.start(t+i*0.14);o.stop(t+i*0.14+0.75);
    });
  }
  function makeNoise(){
    var len=actx.sampleRate*2,buf=actx.createBuffer(1,len,actx.sampleRate);
    var d=buf.getChannelData(0),last=0;
    for(var i=0;i<len;i++){
      var white=Math.random()*2-1;
      last=(last+0.02*white)/1.02;
      d[i]=white*0.5+last*1.4;
    }
    return buf;
  }
  function noiseLoop(type,freq,q){
    var src=actx.createBufferSource();src.buffer=noiseBuf;src.loop=true;
    var f=actx.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q||0.6;
    var g=actx.createGain();g.gain.value=0;
    src.connect(f);f.connect(g);g.connect(sfxGain);src.start();
    return g;
  }
  function init(){
    if(actx)return;
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    actx=new AC();
    /* master -> compressor (gentle limiter) -> destination */
    comp=actx.createDynamicsCompressor();
    comp.threshold.value=-16;comp.knee.value=24;comp.ratio.value=6;
    comp.attack.value=0.008;comp.release.value=0.28;
    comp.connect(actx.destination);
    master=actx.createGain();master.gain.value=volume;master.connect(comp);
    /* track buses -> duckGain -> musicLevel -> master */
    musicLevel=actx.createGain();musicLevel.gain.value=0.85;musicLevel.connect(master);
    duckGain=actx.createGain();duckGain.gain.value=1;duckGain.connect(musicLevel);
    sfxGain=actx.createGain();sfxGain.gain.value=sfxOn?0.85:0;sfxGain.connect(master);
    typingGain=actx.createGain();typingGain.gain.value=1;typingGain.connect(sfxGain);
    if(actx.addEventListener)actx.addEventListener('statechange',function(){
      if(actx.state==='running'){started=true;scheduleMusic();scheduleSfx();}
      if(onState)onState();
    });
    noiseBuf=makeNoise();
    loops.rain=noiseLoop('lowpass',1400,0.4);
    loops.wind=noiseLoop('bandpass',480,0.5);
    loops.tv=noiseLoop('highpass',3200,0.5); /* faint TV static hiss */
    loops.breath=noiseLoop('lowpass',520,0.5);
    loops.cook=noiseLoop('lowpass',650,0.5); /* simmer under the bubbles */
    nextBarTime=actx.currentTime+0.15;
    /* exactly one scheduler pair for the life of the page */
    setInterval(scheduleMusic,200);
    setInterval(scheduleSfx,450);
    setInterval(scheduleTyping,70);
  }
  /* gentle lo-fi piano: Cmaj7 - Am7 - Fmaj7 - G6, soft arpeggio + bass.
     ONE fixed background track for every activity: switching activity
     never changes, restarts or crossfades the music. */
  var TRACK={name:'Afternoon Window',bar:3.4,type:'triangle',chords:[
      {bass:130.81,notes:[261.63,329.63,392.0,493.88]},
      {bass:110.0,notes:[220.0,261.63,329.63,392.0]},
      {bass:87.31,notes:[174.61,220.0,261.63,329.63]},
      {bass:98.0,notes:[196.0,246.94,293.66,329.63]}]};
  var lastAct=null;
  /* music level per activity: same track, only sleep is a little lower */
  var ACT_LEVEL={sleep:0.62};
  /* steady music duck while an activity's continuous sound is present */
  var ACT_DUCK={tv:0.88,cook:0.72,work:0.8,read:0.86,sleep:0.85};
  function currentAct(){return (ctx.mode==='idle')?ctx.activity:null;}
  function currentTrack(){return TRACK;}
  function currentKey(){return 'main';} /* fixed: music never switches */
  /* brief extra dip for one-shot sounds, then recover to baseDuck */
  function duckPulse(depth,hold){
    if(!actx||!musicOn)return;
    var t=actx.currentTime,target=baseDuck*depth;
    duckGain.gain.cancelScheduledValues(t);
    duckGain.gain.setTargetAtTime(target,t,0.06);
    duckGain.gain.setTargetAtTime(baseDuck,t+(hold||0.35),0.55);
  }
  function retireBus(bus,seconds){
    if(!bus)return;
    var t=actx.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setTargetAtTime(0,t,seconds/4);
    setTimeout(function(){try{bus.disconnect();}catch(e){}},seconds*1000+400);
  }
  /* switch the scheduled track: old bus fades out, new bus fades in,
     generation bump cancels any not-yet-scheduled old-track bars */
  function switchTrack(key){
    generation++;
    trackKey=key;
    /* rapid switching: retire any bus still fading, fast */
    fadingBuses.forEach(function(b){retireBus(b,0.35);});
    fadingBuses=[];
    if(trackBus){fadingBuses.push(trackBus);retireBus(trackBus,CROSSFADE);}
    trackBus=actx.createGain();
    var t=actx.currentTime;
    trackBus.gain.setValueAtTime(0.0001,t);
    trackBus.gain.exponentialRampToValueAtTime(1,t+CROSSFADE);
    trackBus.connect(duckGain);
    bar=0;
    nextBarTime=t+0.08;
  }
  function tone(freq,time,dur,vol,type,bus){
    var o=actx.createOscillator(),g=actx.createGain(),f=actx.createBiquadFilter();
    o.type=type||'triangle';o.frequency.value=freq;
    f.type='lowpass';f.frequency.value=1600;
    /* soft attack so notes melt in instead of popping */
    g.gain.setValueAtTime(0,time);
    g.gain.linearRampToValueAtTime(vol,time+0.07);
    g.gain.exponentialRampToValueAtTime(0.0001,time+dur);
    o.connect(f);f.connect(g);g.connect(bus);
    o.start(time);o.stop(time+dur+0.05);
  }
  function scheduleMusic(){
    if(!actx||actx.state!=='running')return;
    var key=currentKey();
    if(key!==trackKey)switchTrack(key);
    if(!musicOn){nextBarTime=actx.currentTime+0.12;return;} /* paused: track waits */
    if(nextBarTime<actx.currentTime-0.1)nextBarTime=actx.currentTime+0.12;
    var gen=generation,bus=trackBus;
    /* short lookahead: few pre-scheduled notes, clean switches */
    while(nextBarTime<actx.currentTime+0.45){
      if(gen!==generation)return; /* superseded mid-loop */
      var track=currentTrack(),BAR=track.bar;
      var ch=track.chords[bar%4],t=nextBarTime;
      /* note lengths stay inside the bar: no bar-on-bar stacking */
      tone(ch.bass,t,Math.min(2.2,BAR*0.72),0.14,'sine',bus);
      tone(ch.bass*2,t+BAR*0.5,Math.min(1.2,BAR*0.4),0.05,'sine',bus);
      var pattern=track.pattern||[0,1,2,3,2,1];
      for(var i=0;i<pattern.length;i++){
        var nt=t+i*(BAR/pattern.length)+((i%2)?0.03:0);
        tone(ch.notes[pattern[i]]*2,nt,1.15,0.085,track.type,bus);
        tone(ch.notes[pattern[i]]*4,nt,0.55,0.016,'sine',bus);
      }
      bar++;nextBarTime+=BAR;
    }
  }
  function burst(dur,freq,vol,type,q){
    if(!actx||!sfxOn)return;
    var t=actx.currentTime;
    var src=actx.createBufferSource();src.buffer=noiseBuf;
    src.playbackRate.value=0.8+Math.random()*0.5;
    var f=actx.createBiquadFilter();f.type=type||'bandpass';
    f.frequency.value=freq;f.Q.value=q||1;
    var g=actx.createGain();
    /* soft attack/release: no click, no abrupt onset */
    var atk=Math.min(0.035,dur*0.35);
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(vol,t+atk);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    src.connect(f);f.connect(g);g.connect(sfxGain);
    src.start(t,Math.random()*1.4);src.stop(t+dur+0.05);
  }
  function chirp(base){
    if(!actx||!sfxOn)return;
    var t=actx.currentTime,n=2+(Math.random()*3|0);
    for(var i=0;i<n;i++){
      var o=actx.createOscillator(),g=actx.createGain();
      var st=t+i*0.16;
      o.type='sine';
      o.frequency.setValueAtTime(base+Math.random()*700,st);
      o.frequency.exponentialRampToValueAtTime(base+1400+Math.random()*700,st+0.07);
      g.gain.setValueAtTime(0,st);
      g.gain.linearRampToValueAtTime(0.018,st+0.04);
      g.gain.exponentialRampToValueAtTime(0.0001,st+0.11);
      o.connect(g);g.connect(sfxGain);o.start(st);o.stop(st+0.14);
    }
  }
  function blip(freq,vol,dur){
    if(!actx||!sfxOn)return;
    var t=actx.currentTime,o=actx.createOscillator(),g=actx.createGain();
    o.type='sine';o.frequency.setValueAtTime(freq,t);
    o.frequency.exponentialRampToValueAtTime(freq*1.7,t+dur);
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(vol,t+0.06);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g);g.connect(sfxGain);o.start(t);o.stop(t+dur+0.03);
  }
  /* one soup bubble: short sine blip sweeping up, like a bubble
     breaking the surface (gu-du). Synthesized, no audio file. */
  function bubble(delay){
    if(!actx||!sfxOn)return;
    var t=actx.currentTime+(delay||0);
    var o=actx.createOscillator(),g=actx.createGain(),f=actx.createBiquadFilter();
    var f0=170+Math.random()*260;
    o.type='sine';
    o.frequency.setValueAtTime(f0,t);
    o.frequency.exponentialRampToValueAtTime(f0*2.6,t+0.11);
    f.type='lowpass';f.frequency.value=1100;
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(0.042,t+0.045);
    g.gain.exponentialRampToValueAtTime(0.0001,t+0.2);
    o.connect(f);f.connect(g);g.connect(sfxGain);
    o.start(t);o.stop(t+0.24);
  }
  /* one keyboard key: a short filtered noise "ta" plus a low thock.
     Quiet but clearly audible over the music, low-passed so it never
     turns harsh or clicky. Synthesized, no audio file. */
  function keyClick(time,space){
    var src=actx.createBufferSource();src.buffer=noiseBuf;
    src.playbackRate.value=0.9+Math.random()*0.35;
    var f=actx.createBiquadFilter();f.type='bandpass';
    f.frequency.value=space?900+Math.random()*300:1600+Math.random()*1800; /* pitch varies key to key */
    f.Q.value=0.9;
    var lp=actx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4200;
    var g=actx.createGain(),vol=space?0.045:0.05+Math.random()*0.025; /* quiet, but clearly audible */
    g.gain.setValueAtTime(0,time);
    g.gain.linearRampToValueAtTime(vol,time+0.004);
    g.gain.exponentialRampToValueAtTime(0.0001,time+0.055);
    src.connect(f);f.connect(lp);lp.connect(g);g.connect(typingGain);
    src.start(time,Math.random()*1.4);src.stop(time+0.09);
    var o=actx.createOscillator(),og=actx.createGain();
    o.type='triangle';o.frequency.value=space?150:210+Math.random()*70;
    og.gain.setValueAtTime(0,time);
    og.gain.linearRampToValueAtTime(space?0.03:0.018,time+0.005);
    og.gain.exponentialRampToValueAtTime(0.0001,time+0.07);
    o.connect(og);og.connect(typingGain);
    o.start(time);o.stop(time+0.09);
    typeClicks++;typeLastAt=time;
  }
  /* typing rhythm: a burst of keys, a thinking pause, another
     burst -- intervals vary like real typing instead of a metronome.
     Keys land roughly with the alternating hand taps (the arms
     oscillate at sin(t*9), one hand down about every 0.35s, so
     2-3 keys fall inside each hand movement). Leaving work mutes
     the keyboard bus at once, including already-scheduled keys. */
  function scheduleTyping(){
    if(!actx||actx.state!=='running')return;
    var working=sfxOn&&ctx.mode==='idle'&&ctx.activity==='work';
    if(!working){
      if(typingGain.gain.value!==0)
        typingGain.gain.setTargetAtTime(0,actx.currentTime,0.015);
      typeBurstLeft=0;typeNextAt=0;
      return;
    }
    if(typingGain.gain.value<1)
      typingGain.gain.setTargetAtTime(1,actx.currentTime,0.03);
    var now=actx.currentTime;
    if(typeNextAt<now)typeNextAt=now+0.05;
    while(typeNextAt<now+0.18){
      if(typeBurstLeft<=0){
        /* thinking pause, then a fresh burst of 3-8 keys */
        typeNextAt+=0.6+Math.random()*1.2;
        typeBurstLeft=3+(Math.random()*6|0);
        if(typeNextAt>=now+0.18)break;
        duckPulse(0.9,0.5);
      }
      var space=Math.random()<0.14; /* occasional spacebar thock */
      keyClick(typeNextAt,space);
      typeBurstLeft--;
      typeNextAt+=space?0.18+Math.random()*0.12:0.11+Math.random()*0.13; /* irregular, never metronomic */
    }
  }
  function scheduleSfx(){
    if(!actx||actx.state!=='running')return;
    var h=ctx.localNow().h,night=(h>=19||h<6),day=(h>=7&&h<18);
    var act=(ctx.mode==='idle')?ctx.activity:null;
    function setLoop(name,v){
      /* slow tau: activity sounds fade in/out, never hard-cut */
      loops[name].gain.setTargetAtTime(sfxOn?v:0,actx.currentTime,0.9);
    }
    setLoop('rain',ctx.weather==='rain'?0.15:0);
    setLoop('wind',ctx.weather==='sunny'&&day?0.014:ctx.weather==='snow'?0.02:ctx.weather==='cloudy'?0.009:0.006);
    setLoop('tv',act==='tv'?0.009:0); /* just a little TV static hiss */
    setLoop('breath',act==='sleep'?0.03:0);
    setLoop('cook',act==='cook'?0.032:0);
    /* music level + steady duck follow the activity, both smoothed */
    var lvl=(ACT_LEVEL[act]||0.85); /* same track; sleep slightly lower */
    musicLevel.gain.setTargetAtTime(musicOn?lvl:0,actx.currentTime,0.9);
    baseDuck=(sfxOn&&ACT_DUCK[act])?ACT_DUCK[act]:1;
    duckGain.gain.setTargetAtTime(baseDuck,actx.currentTime,0.9);
    if(act!==lastAct){lastAct=act;if(onState)onState();}
    if(!sfxOn)return;
    if(ctx.weather==='sunny'&&day&&Math.random()<0.16)chirp(2400);
    if(night&&ctx.weather!=='rain'&&Math.random()<0.5)chirp(4300);
    if(act==='cook'){ /* bubbling pot, stops when she leaves cooking */
      var nb=2+(Math.random()*3|0);
      for(var bi2=0;bi2<nb;bi2++)bubble(Math.random()*0.42);
      duckPulse(0.88,0.4);
    }
    /* work: keyboard typing runs on its own scheduler
       (scheduleTyping) so the rhythm can breathe */
    /* TV: static hiss only -- no program melody fighting the music */
    /* sleep: effects minimal -- breathing loop and night ambience only */
    if(act==='read'&&Math.random()<0.10){
      burst(0.42,1400,0.024,'bandpass',0.8); /* page turn, soft */
      duckPulse(0.9,0.45);
    }
  }
  return {
    setOnState:function(fn){onState=fn;},
    /* must run synchronously inside the user gesture (iOS Safari) */
    unlock:function(){
      init();
      playSilent();
      if(actx&&actx.state!=='running'){
        var p=actx.resume();
        if(p&&p.then)p.then(function(){
          if(actx.state==='running'){started=true;scheduleMusic();scheduleSfx();}
          if(onState)onState();
        }).catch(function(){if(onState)onState();});
      }else if(actx){started=true;scheduleMusic();scheduleSfx();}
      if(onState)onState();
    },
    resumeIfNeeded:function(){
      if(!actx||!(musicOn||sfxOn))return; /* toggled off stays off */
      playSilent();
      if(actx.state==='suspended')actx.resume();
    },
    testSound:function(){
      this.unlock();
      chime();
      setTimeout(function(){burst(0.3,1800,0.05,'bandpass',0.8);},320);
    },
    setVolume:function(v){
      volume=Math.max(0,Math.min(1,v));
      if(actx)master.gain.setTargetAtTime(volume,actx.currentTime,0.05);
    },
    footstep:function(){burst(0.11,300,0.032,'lowpass',0.8);},
    setMusic:function(on){
      musicOn=!!on;
      if(actx)musicLevel.gain.setTargetAtTime(musicOn?0.85:0,actx.currentTime,0.4);
      return musicOn;
    },
    toggleMusic:function(){return this.setMusic(!musicOn);},
    toggleSfx:function(){
      sfxOn=!sfxOn;
      if(actx)sfxGain.gain.setTargetAtTime(sfxOn?0.85:0,actx.currentTime,0.4);
      return sfxOn;
    },
    ensureOn:function(){
      musicOn=true;sfxOn=true;
      this.unlock();
      if(actx){
        musicLevel.gain.setTargetAtTime(0.85,actx.currentTime,0.4);
        sfxGain.gain.setTargetAtTime(0.85,actx.currentTime,0.4);
        scheduleMusic();scheduleSfx();
      }
      chime(); /* immediate audible confirmation inside the tap */
    },
    /* one clean toggle for music+sfx: gains ramp, scheduler pauses,
       the single AudioContext and its intervals are never recreated */
    setSound:function(on){
      if(on){userOff=false;this.ensureOn();}
      else{
        userOff=true;
        musicOn=false;sfxOn=false;
        if(actx){
          musicLevel.gain.setTargetAtTime(0,actx.currentTime,0.25);
          sfxGain.gain.setTargetAtTime(0,actx.currentTime,0.25);
        }
        if(silentEl)silentEl.pause();
      }
      if(onState)onState();
      return musicOn&&sfxOn;
    },
    soundOn:function(){return started&&musicOn&&sfxOn;},
    userOff:function(){return userOff;},
    state:function(){
      return {started:started,music:musicOn,sfx:sfxOn,track:currentTrack().name,
        ctxState:actx?actx.state:'none',
        musicGain:actx?musicLevel.gain.value:0,
        sfxGain:actx?sfxGain.gain.value:0,
        /* mixing diagnostics: one scheduler, <=2 track buses */
        generation:generation,trackKey:trackKey,
        activeBuses:(trackBus?1:0)+fadingBuses.length,
        duck:actx?duckGain.gain.value:1,baseDuck:baseDuck,
        typingClicks:typeClicks,typingGain:typingGain?typingGain.gain.value:0};
    }
  };
})();
ctx.soundStartBtn=document.getElementById('btnSoundStart');
ctx.syncSoundLabels=function syncSoundLabels(){
  var st=ctx.AudioEngine.state();
  document.getElementById('nowPlaying').textContent=ctx.t('Background music')+': '+st.track;
  if(ctx.AudioEngine.soundOn()){
    ctx.soundStartBtn.textContent=ctx.t('Music & sound on');
    ctx.soundStartBtn.classList.add('started');
  }else if(st.started){
    ctx.soundStartBtn.textContent=ctx.t('Music & sound off');
    ctx.soundStartBtn.classList.remove('started');
  }else{
    ctx.soundStartBtn.textContent=ctx.t('Music & sound');
    ctx.soundStartBtn.classList.remove('started');
  }
};
ctx.AudioEngine.setOnState(ctx.syncSoundLabels);
ctx.soundStartBtn.addEventListener('click',function(){
  var on=ctx.AudioEngine.setSound(!ctx.AudioEngine.soundOn());
  ctx.syncSoundLabels();
  ctx.showBubble(on?'Music on ♪':'Music off, quiet company');
});
document.getElementById('volRange').addEventListener('input',function(){
  ctx.AudioEngine.setVolume(this.value/100);
});
/* returning from background: browsers suspend the context, resume it */
document.addEventListener('visibilitychange',function(){
  if(!document.hidden){ctx.AudioEngine.resumeIfNeeded();ctx.syncSoundLabels();}
});
window.addEventListener('focus',function(){
  ctx.AudioEngine.resumeIfNeeded();ctx.syncSoundLabels();
});
window.addEventListener('pageshow',function(){
  ctx.AudioEngine.resumeIfNeeded();ctx.syncSoundLabels();
});
/* Music should simply be playing when she walks in: try to start
   right away on load. Browsers may block audible autoplay before
   any user gesture (AudioContext starts suspended) -- in that case
   the very first touch/click/keypress ANYWHERE on the page starts
   it immediately, no need to tap an activity first. If the user
   deliberately toggled sound off, touches never restart it. */
ctx.AudioEngine.unlock();
ctx.syncSoundLabels();
['pointerdown','touchstart','keydown','click'].forEach(function(evName){
  document.addEventListener(evName,function(e){
    if(ctx.AudioEngine.userOff())return;
    if(e.target&&e.target.closest&&e.target.closest('#btnSoundStart'))return;
    if(!ctx.AudioEngine.soundOn()){ctx.AudioEngine.unlock();ctx.syncSoundLabels();}
  },true);
});

}
