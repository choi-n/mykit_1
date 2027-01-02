// Registers the rat drums as Strudel sounds
function installRat(strudel) {
  const engine = ratEngine();
  const paramNames = ['ratmaterial', 'rattension', 'ratdecay', 'ratvariation'];
  paramNames.forEach((name) => strudel.createParam(name));

  function playSound(voice, time, value, onended) {
    const samples = engine.render(voice, {
      material: value.ratmaterial,
      tension: value.rattension,
      decay: value.ratdecay,
      variation: value.ratvariation,
    });

    const audioContext = strudel.getAudioContext();
    const buffer = audioContext.createBuffer(1, samples.length, engine.rate);
    buffer.copyToChannel(samples, 0);

    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.onended = () => {
      source.disconnect();
      if (onended) {
        onended();
      }
    };
    source.start(time);

    return {
      node: source,
      nodes: {},
      stop: (endTime) => source.stop(endTime),
    };
  }

  engine.voices.forEach((voice) => {
    strudel.registerSound('ratx' + voice, (time, value, onended) => {
      return playSound(voice, time, value, onended);
    });
  });
}
