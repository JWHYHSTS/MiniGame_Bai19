// Keep one live game viewport. Rotating the frame lets the browser map all
// pointer coordinates, native dialogs and media queries to the same axes.
(() => {
  "use strict";
  const frame = document.getElementById("play"),
    box = document.getElementById("screen");
  const root = document.documentElement;
  const full = () =>
    document.fullscreenElement || document.webkitFullscreenElement;
  const openFull = root.requestFullscreen || root.webkitRequestFullscreen;
  const closeFull = document.exitFullscreen || document.webkitExitFullscreen;
  const post = (type, info = {}) =>
    frame.contentWindow.postMessage(
      { mazeScreen: type, ...info },
      location.protocol === "file:" ? "*" : location.origin,
    );
  let enabled = false,
    ownFull = false,
    hadFull = false,
    lockRequested = false,
    sequence = 0,
    last = "";
  function paint(force = false) {
    const w = box.clientWidth,
      h = box.clientHeight;
    if (!w || !h) return;
    const turned = enabled && w < h;
    const sig = [w, h, enabled, turned, !!full()].join("-");
    if (!force && sig === last) return;
    last = sig;
    frame.style.width = (turned ? h : w) + "px";
    frame.style.height = (turned ? w : h) + "px";
    frame.style.transform = turned
      ? "translateX(" + w + "px) rotate(90deg)"
      : "none";
    post("status", { enabled, turned, full: !!full() });
  }
  function release() {
    if (lockRequested) {
      try {
        screen.orientation?.unlock?.();
      } catch {}
    }
    lockRequested = false;
  }
  async function leaveFullscreen() {
    if (full() && closeFull)
      try {
        await closeFull.call(document);
      } catch {}
  }
  function stop() {
    ++sequence;
    enabled = false;
    release();
    const close = ownFull;
    ownFull = false;
    hadFull = false;
    paint(true);
    if (close) leaveFullscreen();
  }
  async function start() {
    const id = ++sequence,
      alreadyFull = !!full();
    enabled = true;
    hadFull = !!full();
    paint(true);
    if (!full() && openFull) {
      ownFull = true;
      try {
        await openFull.call(root);
      } catch {
        if (sequence === id) ownFull = false;
      }
    }
    if (sequence !== id) {
      if (!enabled && !alreadyFull && full()) leaveFullscreen();
      return;
    }
    hadFull = !!full();
    if (screen.orientation?.lock) {
      lockRequested = true;
      try {
        await screen.orientation.lock("landscape");
      } catch {}
      if (!enabled) release();
    }
    paint(true);
  }
  async function menuFullscreen() {
    if (full()) return leaveFullscreen();
    if (openFull)
      try {
        await openFull.call(root);
        return;
      } catch {}
    post("notice", {
      text: "Trình duyệt chưa cho phép toàn màn hình. Bạn vẫn có thể chọn Chơi màn hình ngang.",
    });
  }
  function command(cmd) {
    if (cmd === "toggle") enabled ? stop() : start();
    if (cmd === "end" && enabled) stop();
    if (cmd === "sync") paint(true);
    if (cmd === "fullscreen") menuFullscreen();
  }
  window.mazeViewport = command;
  window.addEventListener("message", (e) => {
    if (
      e.source === frame.contentWindow &&
      (e.origin === location.origin ||
        (location.protocol === "file:" && e.origin === "null"))
    )
      command(e.data?.mazeCommand);
  });
  function fullscreenChanged() {
    if (full()) hadFull = true;
    else if (enabled && hadFull) {
      ownFull = false;
      stop();
      return;
    }
    paint();
  }
  for (const event of ["fullscreenchange", "webkitfullscreenchange"])
    document.addEventListener(event, fullscreenChanged);
  window.addEventListener("resize", () => paint());
  window.addEventListener("pageshow", () => paint(true));
  window.addEventListener("pagehide", () => {
    if (enabled) stop();
  });
  if (window.ResizeObserver) new ResizeObserver(() => paint()).observe(box);
  frame.addEventListener("load", () => {
    paint(true);
    frame.focus();
  });
  paint();
})();
