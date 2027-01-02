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
    /** İzlerin dili, sırayla. */
    languages: [],
    /** Filmin süresi; canlı yayında 0'dır. */
    length: 100 * 60_000,
    /** Oynatıcıya verilen komutlar. */
    log: [], seeks: [], selected: {},
    seekDelay: 30,
    get time() { return time; },
    /** Filmin içindeki altyazı. */
    say: (text, ms = 2_000, type = "0") => listener.onsubtitlechange(String(ms), text, type, []),
    /** Yayın sonuna geldi. */
    end: () => listener.onstreamcompleted(),
    /** Veri gelmez: süre durur, sonra sürer. */
    stall: (ms) => { stalled = true; listener.onbufferingstart?.(); setTimeout(() => { stalled = false; listener.onbufferingcomplete?.(); }, ms); },
    /** Oynayan yayını koparır. */
    cut: () => listener.onerror("PLAYER_ERROR_CONNECTION_FAILED"),
  });
  let stalled = false;
  let listener, timer, url, ticket = 0, time = 0, seeking = 0;
  const stored = () => /\/(movie|series)\//.test(url);
  const need = (...states) => { if (seeking) throw Object.assign(new Error("sarma sürüyor"), { name: "InvalidAccessError" }); if (!states.includes(tv.state)) throw Object.assign(new Error(tv.state), { name: "InvalidStateError" }); };
  const avplay = {
    getState: () => tv.state,
    open: (address) => { need("NONE"); tv.log.push("open"); tv.selected = {}; time = 0; url = address; tv.opened.push(address); tv.state = "IDLE"; },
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
      tv.log.push("play");
      clearInterval(timer);
      timer = setInterval(() => stalled || seeking || listener.oncurrentplaytime((time += 100)), 100);
    },
    pause: () => { need("PLAYING", "PAUSED"); clearInterval(timer); tv.state = "PAUSED"; tv.log.push("pause"); },
    seekTo: (ms, done) => {
      need("READY", "PLAYING", "PAUSED");
      tv.seeks.push(ms);
      const mine = ++seeking;
      const at = ticket;
      setTimeout(() => { if (seeking !== mine || at !== ticket || tv.state === "NONE") return; seeking = 0; time = ms; done(); }, tv.seekDelay);
    },
    getDuration: () => (stored() ? tv.length : 0),
    getCurrentStreamInfo: () => {
      need("READY", "PLAYING", "PAUSED");
      const all = avplay.getTotalTrackInfo();
      const chosen = (type) => all.find((track) => track.type === type && track.index === (tv.selected[type] ?? track.index));
      return [chosen("VIDEO"), chosen("AUDIO"), ...("TEXT" in tv.selected ? [chosen("TEXT")] : [])].filter(Boolean);
    },
    setSelectTrack: (type, index) => { need(...(type === "AUDIO" ? ["PLAYING"] : ["PLAYING", "PAUSED"])); tv.selected[type] = index; },
    stop: () => { clearInterval(timer); tv.log.push("stop"); if (tv.state !== "NONE") tv.state = "IDLE"; },
    close: () => { clearInterval(timer); seeking = 0; tv.log.push("close"); tv.state = "NONE"; },
    getTotalTrackInfo: () => tv.tracks.map((type, index) => ({ index, type, extra_info: JSON.stringify({ ...(type === "VIDEO" ? { fourCC: "H264", Width: "1920", Height: "1080" } : { fourCC: "AACL", channels: "2" }), ...(tv.languages[index] ? { [type === "TEXT" ? "track_lang" : "language"]: tv.languages[index] } : {}) }) })),
  };
  window.webapis = {
    avplay,
    productinfo: { getModel: () => "QE55U8000F", getFirmware: () => "T-DENEME-1234.5", getDuid: () => { throw new Error("DUID sorulmaz"); } },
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
