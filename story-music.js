(() => {
  const chords = [[60,64,67,71],[57,60,64,67],[53,57,60,65],[55,60,62,67]];
  window.playStoryMusicPhrase = (context, output, notes, step, quiet) => {
    chords[step % chords.length].forEach((pitch, i) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const time = context.currentTime + i * .13;
      oscillator.type = 'sine';
      oscillator.frequency.value = 440 * Math.pow(2,(pitch - 69) / 12);
      gain.gain.setValueAtTime(.0001,time);
      gain.gain.exponentialRampToValueAtTime(quiet ? .005 : .009,time + .65);
      gain.gain.exponentialRampToValueAtTime(.0001,time + 6.5);
      oscillator.connect(gain);
      gain.connect(output);
      notes.add(oscillator);
      oscillator.onended = () => { notes.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
      oscillator.start(time);
      oscillator.stop(time + 6.6);
    });
  };
})();
