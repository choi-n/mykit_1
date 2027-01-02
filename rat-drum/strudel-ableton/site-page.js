// Runs inside the strudel.cc page. Run synth/strudel/build.py after changing it

let scheduler = null;
let originalSetCps = null;
let reportedBpm = null;

function sendToMax(name, value) {
  if (!window.max) {
    return;
  }
  if (value === undefined) {
    window.max.outlet(name);
  } else {
    window.max.outlet(name, value);
  }
}

// Live controls the tempo, so Strudel's own setCps is turned off
function takeOverTempo() {
  scheduler = window.strudelMirror.repl.scheduler;
  originalSetCps = scheduler.setCps.bind(scheduler);
  scheduler.setCps = () => {};
}

function updateTempo() {
  const bpm = window.ratBpm;
  if (!bpm) {
    return;
  }
  if (scheduler !== window.strudelMirror.repl.scheduler) {
    takeOverTempo();
  }

  const cps = bpm / 60 / 4;
  if (scheduler.cps !== cps) {
    originalSetCps(cps);
    return;
  }
  if (reportedBpm !== bpm) {
    reportedBpm = bpm;
    sendToMax('follows', bpm);
  }
}

const loadTimer = setInterval(() => {
  const isLoaded = window.strudelMirror && window.registerSound && window.createParam;
  if (!isLoaded) {
    return;
  }
  clearInterval(loadTimer);

  installRat({
    createParam: window.createParam,
    registerSound: window.registerSound,
    getAudioContext: window.getAudioContext,
  });
  document.title = 'strudel.cc + mykit_1';
  sendToMax('ready');
  setInterval(updateTempo, 250);
}, 200);
