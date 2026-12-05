chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === 'play-sound') Sounds.play(msg.sound, msg.volume);
});
