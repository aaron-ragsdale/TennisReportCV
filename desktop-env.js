// Shared pages use local runtime assets when launched from Electron's loopback server.
window.TENNIS_DESKTOP=location.hostname==='127.0.0.1'&&location.port==='43187'&&/Electron\//.test(navigator.userAgent);
window.tennisAsset=(local,remote)=>window.TENNIS_DESKTOP?local:remote;
