// TV'nin yerine geçen taklit; sayfa açılmadan yüklenir. AVPlay'in gerçek davranışını kanıtlamaz.
// Denemeler onu window.tv üzerinden yönetir ve izler.
(() => {
  const tv = (window.tv = {
    opened: [], buffers: [], state: "NONE", saver: [], exited: 0, online: true,
    /** Uygulamanın kaydettiği tuş kodları. Kumandada olmayanlar `window.olmayanTuslar`dadır. */
    keys: {},
    /** Hazırlığın süresi. */
    delay: 30,
    /** Bu metni içeren adresler açılmaz. */
    refuse: undefined,
    tracks: ["VIDEO", "AUDIO"],
    /** Veri gelmez: süre durur, sonra sürer. */
    stall: (ms) => { stalled = true; listener.onbufferingstart?.(); setTimeout(() => { stalled = false; listener.onbufferingcomplete?.(); }, ms); },
    /** Oynayan yayını koparır. */
    cut: () => listener.onerror("PLAYER_ERROR_CONNECTION_FAILED"),
  });
  let stalled = false;
  let listener, timer, url, ticket = 0;
  const need = (...states) => { if (!states.includes(tv.state)) throw Object.assign(new Error(tv.state), { name: "InvalidStateError" }); };
  const avplay = {
    getState: () => tv.state,
    open: (address) => { need("NONE"); url = address; tv.opened.push(address); tv.state = "IDLE"; },
    setBufferingParam: (_, __, seconds) => { need("IDLE"); if (seconds < 4) throw new Error("en az 4"); tv.buffers.push(seconds); },
    setListener: (given) => (listener = given),
    setDisplayMethod: (mode) => { need("IDLE", "READY", "PLAYING", "PAUSED"); tv.shape = mode; },
    setDisplayRect: () => need("IDLE", "READY", "PLAYING", "PAUSED"),
    prepareAsync: (done, failed) => {
      need("IDLE");
      const mine = ++ticket;
      setTimeout(() => {
        if (tv.refuse && url.includes(tv.refuse)) return failed({ name: "InvalidAccessError", message: url });
        if (mine === ticket && tv.state === "IDLE") tv.state = "READY";
        done();
      }, tv.delay);
    },
    play: () => {
      need("READY", "PAUSED");
      tv.state = "PLAYING";
      let time = 0;
      timer = setInterval(() => stalled || listener.oncurrentplaytime((time += 100)), 100);
    },
    stop: () => { clearInterval(timer); if (tv.state !== "NONE") tv.state = "IDLE"; },
    close: () => { clearInterval(timer); tv.state = "NONE"; },
    getTotalTrackInfo: () => tv.tracks.map((type, index) => ({ index, type, extra_info: JSON.stringify({ fourCC: type === "AUDIO" ? "AACL" : "H264", channels: "2" }) })),
  };
  window.webapis = {
    avplay,
    productinfo: { getModel: () => "QE55U8000F" },
    network: { isConnectedToGateway: () => tv.online },
    appcommon: { AppCommonScreenSaverState: { SCREEN_SAVER_ON: 1, SCREEN_SAVER_OFF: 0 }, setScreenSaver: (state) => tv.saver.push(state) },
  };
  const KEYS = { ChannelUp: 427, ChannelDown: 428, Guide: 458, ColorF0Red: 403, ColorF1Green: 404, ColorF2Yellow: 405, ColorF3Blue: 406, ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i, 48 + i])) };
  window.tizen = {
    tvinputdevice: {
      getSupportedKeys: () => Object.entries(KEYS).filter(([name]) => !(window.olmayanTuslar ?? []).includes(name)).map(([name, code]) => ({ name, code })),
      registerKey: (name) => { if (!(name in KEYS) || (window.olmayanTuslar ?? []).includes(name)) throw new Error(name); tv.keys[KEYS[name]] = true; },
    },
    systeminfo: { getAvailableMemory: () => 5e8 }, application: { getCurrentApplication: () => ({ exit: () => tv.exited++ }) },
  };
})();
