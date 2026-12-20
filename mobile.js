const MazeScreen = (() => {
  "use strict";
  const touch =
    matchMedia("(any-pointer: coarse)").matches || navigator.maxTouchPoints > 0;
  const available = parent !== window && touch;
  const symbol =
    '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6.5" width="20" height="11.5" rx="2.4"/><path d="M18.5 11v2M5 4c2.5-2.1 6.7-2.7 10-1.6M5 1.5V4h2.5M19 20c-2.5 2.1-6.7 2.7-10 1.6M19 22.5V20h-2.5"/></svg>';
  let enabled = false;
  function send(cmd) {
    if (window.parent === window) return;
    // A direct call keeps user activation on same-origin deployments. Local
    // file URLs can have opaque origins and use a source-checked message.
    try {
      if (parent.mazeViewport) {
        parent.mazeViewport(cmd);
        return;
      }
    } catch {}
    parent.postMessage(
      { mazeCommand: cmd },
      location.protocol === "file:" ? "*" : location.origin,
    );
  }
  function label() {
    return enabled ? "Tự động" : "Chơi màn hình ngang";
  }
  function control(place) {
    if (!available) return "";
    return `<button class="rotatePhone ${place}" type="button" aria-pressed="${enabled}" onclick="MazeScreen.toggle()">${symbol}<span>${label()}</span></button>`;
  }
  function update() {
    document.querySelectorAll(".rotatePhone").forEach((el) => {
      el.setAttribute("aria-pressed", String(enabled));
      el.querySelector("span").textContent = label();
      el.title = enabled
        ? "Trở về hướng tự động theo điện thoại"
        : "Chơi màn hình ngang";
    });
  }
  function clearTouch() {
    if (!available) return;
    const sticky = aim.sticky;
    resetInput();
    aim.sticky = sticky;
    hudTouches.clear();
    if (stickPointer != null && st.hasPointerCapture(stickPointer))
      st.releasePointerCapture(stickPointer);
    stickPointer = null;
  }
  let stickPointer = null;
  function init() {
    if (!available) return;
    $("home").insertAdjacentHTML("beforeend", control("rotateLobby"));
    $("hud").insertAdjacentHTML("beforeend", control("rotateHud"));
    st.addEventListener("pointerdown", (e) => {
      stickPointer = e.pointerId;
    });
    st.addEventListener("lostpointercapture", () => {
      stickPointer = null;
    });
    window.addEventListener("resize", clearTouch);
    send("sync");
  }
  window.addEventListener("message", (e) => {
    if (
      e.source !== parent ||
      !(
        e.origin === location.origin ||
        (location.protocol === "file:" && e.origin === "null")
      )
    )
      return;
    const msg = e.data;
    if (msg?.mazeScreen === "notice") {
      say(msg.text);
      return;
    }
    if (msg?.mazeScreen !== "status") return;
    enabled = !!msg.enabled;
    update();
  });
  return {
    init,
    control,
    toggle() {
      clearTouch();
      send("toggle");
    },
    fullscreen() {
      send("fullscreen");
    },
  };
})();
