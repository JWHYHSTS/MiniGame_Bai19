// Lobby, contextual hints, control bindings and unscored practice route.
const outfits = ["Minh", "An", "Vy"];
const regions = ["Rừng cổ đại", "Đền dung nham", "Thành băng"];
const extras = ["Hồi máu", "Tăng tốc", "Tàng hình", "Đóng băng", "Khiên"];
function launchUI() {
  MazeScreen.init();
  cfg = {
    cam: "TPP",
    fovT: 65,
    fovF: 70,
    sensT: 90,
    sensF: 76,
    outfit: 0,
    ...cfg,
  };
  if (!["TPP", "FPP", "TAC"].includes(cfg.cam)) cfg.cam = "TPP";
  document.body.classList.toggle("touch", isTouch());
  $("chapters").innerHTML = regions
    .map(
      (r, i) =>
        `<button onclick="missions(${i})" style="background-image:linear-gradient(0deg,#061015ed,transparent 92%),url('portraits/zone${i}.jpg')"><span>0${i + 1}</span><strong>${r}</strong></button>`,
    )
    .join("");
  $("shortcut").innerHTML =
    "<kbd>V</kbd> Đổi góc　<kbd>C</kbd> Trên cao　<kbd>G</kbd> Dẫn đường　<kbd>M</kbd> Bản đồ　<kbd>Esc</kbd> Nghỉ";
}
function bar() {
  $("top").innerHTML =
    (s
      ? '<button title="Tạm nghỉ" aria-label="Tạm nghỉ" onclick="pauseGame()">Ⅱ</button><button title="Hướng dẫn" onclick="help()">?</button>'
      : btn("Giáo viên", "teacher()")) +
    '<button title="Cài đặt" aria-label="Cài đặt" onclick="settings()">⚙</button><button title="Toàn màn hình" aria-label="Toàn màn hình" onclick="theater()">⛶</button>';
}
async function theater() {
  if (window!==parent) return MazeScreen.fullscreen();
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen)
      await document.documentElement.requestFullscreen();
    else say("Hãy xoay ngang để nhìn rộng hơn.");
  } catch {
    say("Thiết bị chưa cho phép toàn màn hình.");
  }
}
function choose(values, current) {
  return Object.entries(values)
    .map(
      ([k, v]) =>
        `<option value="${k}" ${k == current ? "selected" : ""}>${v}</option>`,
    )
    .join("");
}
function viewSettings() {
  const range = (k, title, a, b) =>
    `<label class="row">${title}<span><input type="range" min="${a}" max="${b}" value="${cfg[k]}" oninput="cfg.${k}=+this.value;this.nextElementSibling.textContent=this.value;saveCfg()"><output>${cfg[k]}</output></span></label>`;
  return `<small>Tuỳ chỉnh thiết bị</small><h2>Hình ảnh và âm thanh</h2>
 <label class="row">Góc nhìn<select data-perspective onchange="useCamera(this.value)">${choose({ TPP: "TPP · Sau vai", FPP: "FPP · Thứ nhất", TAC: "Chiến thuật" }, cfg.cam)}</select></label>
 <label class="row">Góc chiến thuật<select onchange="selectView(this.value)">${choose({ 60: "60° · Nghiêng", 90: "90° · Thẳng đứng" }, viewState.mode)}</select></label>
 <label class="row">Đồ họa<select onchange="quality(this.value)">${choose({ light: "Thấp", medium: "Trung bình", high: "Cao", ultra: "Ultra" }, cfg.graphics)}</select></label>
 <label class="row">Giảm chuyển động<input type="checkbox" ${viewState.lowMotion ? "checked" : ""} onchange="viewState.lowMotion=this.checked;viewUI();writeView()"></label>
 <p class="muted">Camera không rung khi chạy hay bị đánh. Nếu thấy choáng, thử góc chiến thuật 90° hoặc giảm độ nhạy.</p>
 ${range("sensT", "Độ nhạy TPP", 20, 180)}${range("sensF", "Độ nhạy FPP", 20, 180)}
 ${range("fovT", "Tầm nhìn TPP (°)", 52, 86)}${range("fovF", "Tầm nhìn FPP (°)", 52, 86)}
 <hr><small>Âm lượng</small>`;
}
function missions(i = 0) {
  const v = read("save");
  show(`<small>Hành trình　/　03 vùng</small><h2>${titles[i]}</h2><div class="tabs">${regions.map((n, j) => btn("0" + (j + 1) + " · " + n, "missions(" + j + ")", j === i ? "gold" : "dark")).join("")}</div>
 <div class="missionPicture" style="background-image:url('portraits/zone${i}.jpg')"></div>
 <p>${6 + i * 2} × ${6 + i * 2} ô　•　${3 + i * 2} quái vật　•　4 pha lê</p>
 <p><b>Thủ lĩnh</b>　${roster[i][0]}<br>${traits[i][0]}. Bạn có ${String(levels[i].notice).replace(".", ",")} giây để rẽ sau khi bị phát hiện.</p>
 <ol>${rewards
   .slice(i * 4, i * 4 + 4)
   .map((t, k) => "<li>" + t + (v?.q > i * 4 + k ? " ✓" : "") + "</li>")
   .join("")}</ol>
 <p class="muted">Giải đủ 4 câu rồi đi vào cổng vàng. Ba vùng mở theo thứ tự.</p>${btn("Xem quái vật", "closeBox();gallery(" + [0, 3, 8][i] + ")", "gold")}${back()}`);
}
function outfitMenu() {
  show(
    "<small>Đội thám hiểm</small><h2>Chọn trang phục</h2><p>Chọn áo và nhân vật cho hành trình mới. Bạn có thể kéo nhân vật trong sảnh để xoay.</p>" +
      outfits
        .map((n, i) =>
          btn(
            n + " · " + ["San hô", "Xanh ngọc", "Thạch anh"][i],
            "changeOutfit(" + i + ")",
            i === cfg.outfit ? "gold" : "dark",
          ),
        )
        .join("") +
      "<p class=muted>Trọng lượng và tốc độ của ba nhân vật như nhau.</p>" +
      back(),
  );
}
function changeOutfit(i) {
  cfg.outfit = i;
  saveCfg();
  homeScreen();
}
function setup() {
  show(`<small>Bài 19　/　Phương trình bậc hai một ẩn</small><h2>Bắt đầu hành trình</h2>
 <label class="row">Biệt danh<input id="nick" maxlength="40" placeholder="Nhà thám hiểm"></label>
 <label class="row">Lớp<input id="cls" maxlength="15" placeholder="Ví dụ 9A"></label>
 <label class="row">Nhân vật<select id="who">${choose(["Minh · Cam san hô", "An · Xanh ngọc", "Vy · Tím thạch anh"], cfg.outfit)}</select></label>
 <label class="row">Góc nhìn<select data-perspective onchange="useCamera(this.value)">${choose({ TPP: "TPP · Sau vai", FPP: "FPP · Thứ nhất", TAC: "Chiến thuật" }, cfg.cam)}</select></label>
 <div class="picker"><button type="button" onclick="useCamera('TPP');this.closest('article').querySelector('select:last-of-type[data-perspective]').value='TPP'"><img src="portraits/zone0.jpg" alt="">TPP · Sau vai</button><button type="button" onclick="useCamera('FPP');this.closest('article').querySelector('select:last-of-type[data-perspective]').value='FPP'"><img src="portraits/first.jpg" alt="">FPP · Thứ nhất</button></div>
 <p>${read("save") ? "Khởi hành sẽ thay thế lượt đang lưu trên máy." : "Tìm 4 pha lê ở mỗi vùng và mở cổng thoát."}</p>
 ${MazeScreen.control("rotateMenu")}${btn("Khởi hành", "beginTrip()", "gold")}${btn("Tập chơi trước", "training()", "dark")}${back()}`);
}
function beginTrip() {
  let v = fresh();
  cfg.outfit = v.char;
  saveCfg();
  start(initLevel(v));
}
function intro() {
  if (s.training) {
    show(
      `<small>Sân tập　/　Không tính điểm</small><h2>Đến gần pha lê xanh</h2><p>Bạn chỉ cần đi thẳng. ${isTouch() ? "Kéo cần tròn bên trái lên trên. Thả tay để dừng." : "Giữ W khoảng một giây rồi thả ra."}</p><p>Khi thấy chữ <b>Giải mã</b>, ${isTouch() ? "chạm nút đó bên phải" : "nhấn F"}. Bạn được thử lại thoải mái. Sân tập không có quái hay bẫy và không thay đổi điểm lưu.</p>${MazeScreen.control("rotateMenu")}${btn("Vào sân tập", "closeBox()", "gold")}${btn("Về sảnh", "homeScreen()", "dark")}`,
    );
    return;
  }
  show(`<small>${test ? "Thử nghiệm" : "Thám hiểm"}　/　Vùng 0${level + 1}　·　${pack.length} quái</small><h2>${titles[level]}</h2>
 <div class="lineup">${roster[level].map((n, i) => `<img alt="${n}" title="${n}" src="portraits/${String(i + [0, 3, 8][level]).padStart(2, "0")}.jpg">`).join("")}</div>
 <p>${s.moved ? "Đã thu " + s.found.length + " / 4 pha lê." : "Pha lê đầu tiên ở ngay trước mặt."} ${isTouch() ? "Kéo cần tròn để đi, vuốt nền để nhìn quanh. Chạm Giải mã khi ở gần." : "Dùng WASD để đi, nhấn F cạnh pha lê. Nhấn Esc để lấy lại con trỏ chuột."}</p>
 <p>Giải đủ 4 câu rồi tìm cổng vàng. Quái tuần tra khi bạn bắt đầu di chuyển. Thấy dấu <b>!</b> thì chạy và rẽ khuất tường.</p>
 <p class="muted">${topView() ? "Góc trên cao giữ cố định hướng Bắc." : isTouch() ? "Dùng nút Cao để nhìn toàn cảnh." : "Bấm V để đổi TPP/FPP, C để nhìn từ trên cao. Nếu chuột chưa xoay, bấm hoặc kéo nền game."}</p>
 ${MazeScreen.control("rotateMenu")}${btn("Vào mê cung", "closeBox()", "gold")}${btn("Hướng dẫn", "help()", "dark")}${btn("Về sảnh", "homeScreen()", "dark")}`);
}
function pauseGame() {
  save();
  show(
    "<small>Maze Escape　/　" +
      titles[level] +
      "</small><h2>Tạm nghỉ</h2><p>" +
      (s.training
        ? "Sân tập không ghi điểm."
        : test
          ? "Bạn đang chơi thử."
          : "Hành trình đã lưu trên thiết bị.") +
      "</p>" +
      btn("Tiếp tục", "closeBox()", "gold") +
      MazeScreen.control("rotateMenu") +
      btn("Hướng dẫn", "help()", "dark") +
      btn("Cài đặt", "settings()", "dark") +
      btn("Túi đồ", "backpack()", "dark") +
      btn("Về sảnh", "homeScreen()", "dark") +
      (test && !s.training
        ? btn("Giáo viên", "homeScreen();admin()", "dark")
        : "") +
      (s.training ? btn("Tập lại", "training()", "dark") : ""),
  );
}
function backpack() {
  show(`<small>Trang bị　/　${esc(s.name)}</small><h2 id="bagTitle">Túi đồ</h2><p><b>◆ ${s.found.length}/${s.training ? 1 : 4}</b> pha lê　·　${s.coins} vàng　·　${s.hp} máu</p>
 <p>Đèn pin　·　${aim.light ? "Đang bật" : "Đang tắt"} ${btn("Bật / tắt", "lightSwitch();backpack()", "dark")}</p>
 <p>Rương đã mở　<b>${s.taken.length}/${boxes.length}</b></p>
 ${["speed", "invis", "ice", "guard"].map((k, i) => '<div class="row">' + extras[i + 1] + "<b>" + (s[k] ? Math.ceil(s[k]) + " giây" : "—") + "</b></div>").join("")}
 <p class="muted">Mở rương bằng F hoặc nút Mở rương để nhận 25 vàng và dùng ngay một vật phẩm. Hồi máu cộng tối đa 40. Các hiệu ứng khác kéo dài 15 giây.</p>${btn("Quay lại", "closeBox()", "gold")}`);
}
function training() {
  const v = initLevel(fresh());
  v.original = s?.training ? s.original : cfg.cam;
  cfg.cam = v.original;
  v.training = true;
  v.seed = 1909;
  v.char = cfg.outfit;
  start(v, true);
}
function sample() {
  show(`<small>Sân tập　/　Bước 2 trong 3</small><h2>Giải mã pha lê</h2>
 <p>Chọn đủ hai nghiệm của phương trình sau.</p><div class="formula">${fmt("x^2-9=0")}</div>
 <p>Chuyển vế được x² = 9. Cả 3 và −3 đều có bình phương bằng 9.</p>
 ${btn("A　x = 3", "sampleResult(false)", "choice")}${btn("B　x = −3 hoặc x = 3", "sampleResult(true)", "choice")}${btn("C　x = −9 hoặc x = 9", "sampleResult(false)", "choice")}
 <p id="feedback"></p>${btn("Để sau", "closeBox()", "dark")}`);
}
function sampleResult(ok) {
  if (!ok) {
    $("feedback").innerText =
      "Chưa đủ hoặc chưa đúng. Hãy thử đáp án B vì (−3)² = 3² = 9.";
    return;
  }
  sealGem();
  s.ice = 0;
  useCamera("TAC", false);
  show(`<small>Sân tập　/　Bước 3 trong 3</small><h2>Đi qua cổng vàng</h2><p>Bạn đã nhận pha lê. Bây giờ hãy thử góc nhìn từ trên cao. Cổng ở ngay <b>phía dưới</b> nhân vật.</p>
 <p>${isTouch() ? "Chạm Dẫn đường rồi kéo cần tròn xuống dưới." : "Nhấn G để hiện các đốm sáng, sau đó giữ S để đi xuống."} Đi vào giữa cổng để hoàn tất.</p>${btn("Thử ngay", "closeBox()", "gold")}`);
}
function passTraining() {
  s.finished = true;
  guide.clear();
  show(
    "<small>Hoàn thành sân tập</small><h2>Sẵn sàng thám hiểm!</h2><p>Trong hành trình thật, bạn cần thu 4 pha lê ở mỗi màn. Quái và bẫy dừng khi bạn đang giải toán.</p>" +
      btn("Chơi chính thức", "homeScreen();setup()", "gold") +
      btn("Tập lại", "training()", "dark") +
      btn("Về sảnh", "homeScreen()", "dark"),
  );
}
function help(page = isTouch() ? 1 : 0) {
  const keyboard = page === 0;
  let rows = keyboard
    ? [
        [
          "W A S D",
          "Đi tới, sang trái, lùi, sang phải. Cũng có thể dùng phím mũi tên.",
        ],
        [
          "Chuột",
          "Bấm nền để bắt chuột rồi di chuột. Nếu trình duyệt chặn, giữ chuột trái và kéo. Esc trả con trỏ về.",
        ],
        ["Shift", "Giữ cùng phím di chuyển để chạy. Thả ra để hồi thể lực."],
        [
          "V / C",
          "V đổi sau vai và góc thứ nhất. C bật góc trên cao hoặc quay về.",
        ],
        [
          "Alt / Q / E",
          "Giữ Alt rồi rê chuột để nhìn quanh mà vẫn đi theo hướng cũ. Q đổi sang vai trái, E sang vai phải trong TPP.",
        ],
        ["F", "Giải mã pha lê hoặc mở rương khi đứng gần."],
        [
          "G / M",
          "G hiện đốm sáng trong 9 giây, hồi sau 15 giây. M mở hoặc đóng bản đồ lớn.",
        ],
        ["L / Tab", "L bật đèn pin. Tab mở hoặc đóng túi đồ."],
        [
          "Esc / H",
          "Esc tạm nghỉ. H mở hướng dẫn. Trong góc trên cao, cuộn chuột để thu phóng.",
        ],
      ]
    : [
        [
          "Tay trái",
          "Kéo cần tròn theo hướng muốn đi, thả để dừng. Chạm Chạy một lần để chạy nhanh, chạm lần nữa để đi bộ.",
        ],
        [
          "Tay phải",
          "Vuốt vùng trống bên phải để nhìn quanh trong TPP hoặc FPP. Có thể giữ cần tròn và vuốt cùng lúc.",
        ],
        [
          "TPP / FPP",
          "Chạm nút mang tên góc hiện tại để đổi góc. Đổi vai chỉ dùng được trong TPP.",
        ],
        [
          "Cao",
          "Chạm để nhìn từ trên cao, chạm lại để quay về. Bấm 60° hoặc 90° để đổi độ nghiêng. Chụm hoặc tách hai ngón để thu phóng.",
        ],
        [
          "Dẫn đường",
          "Chạm để hiện đường sáng trong 9 giây. Sau 15 giây có thể dùng lại.",
        ],
        [
          "Giải mã",
          "Đứng cạnh pha lê, nút Dẫn đường sẽ đổi thành Giải mã. Chạm để giải câu hỏi. Với rương, chạm Mở rương.",
        ],
        [
          "Đèn / Túi",
          "Bật đèn để soi đường. Mở túi để xem vàng và thời gian hiệu ứng còn lại.",
        ],
        [
          "Bản đồ / Ⅱ",
          "Chạm bản đồ nhỏ để phóng to và dừng game, chạm lại để đóng. Nút Ⅱ mở menu nghỉ.",
        ],
      ];
  const demo = keyboard
    ? "Giữ W đến khi thấy “F · Giải mã”. Thả W, nhấn F và chọn đáp án. Sau đó nhấn G để tìm pha lê tiếp theo."
    : "Kéo cần bên trái lên trên. Khi thấy “Giải mã”, thả tay rồi chạm nút đó. Trả lời xong, chạm Dẫn đường để tìm viên tiếp theo.";
  show(`<small>Hướng dẫn chơi　/　Bài 19</small><h2>Thoát khỏi mê cung</h2><div class="tabs">${["Máy tính", "Điện thoại", "Mẹo & ví dụ"].map((n, i) => btn(n, "help(" + i + ")", page === i ? "gold" : "dark")).join("")}</div>
 ${
   page < 2
     ? `<p>Mỗi màn cần <b>4 pha lê</b>. Giải đúng một câu để lấy một viên. Đủ 4 viên, đi vào cổng vàng.</p>
 ${keyboard?"":'<div class="rotateGuide"><strong>Chơi màn hình ngang</strong><p>Chạm nút ở sảnh hoặc trong mê cung, rồi cầm máy ngang. Nếu máy khóa dọc, hãy để cạnh trên điện thoại bên trái. Khi muốn xoay theo thiết bị, chạm <b>Tự động</b>. Bạn cũng có thể đổi trong menu Ⅱ mà không cần thoát màn.</p>'+MazeScreen.control("rotateMenu")+'</div>'}
 ${controlDemo(keyboard)}<div class="example"><b>Thử ngay ở lối vào</b><br>${demo}</div>
 <div class="keyrows">${rows.map(([k, v]) => "<div><b>" + k + "</b><span>" + v + "</span></div>").join("")}</div>`
     : `
 <h3>Nhập đáp án thế nào?</h3><p>Với x² − 9 = 0, nhập <b>−3</b> ở ô đầu và <b>3</b> ở ô sau. Hai nghiệm có thể đảo thứ tự. Đề hỏi chiều rộng và chiều dài thì điền đúng nhãn. Trên điện thoại, chạm ô cần điền rồi dùng dãy số và ký hiệu ngay dưới ô. Chọn <b>Vô nghiệm</b> khi cần, hoặc <b>Bàn phím</b> để nhập chữ.</p>
 <h3>Nếu bị đuổi</h3><p>Dấu <b>!</b> là lúc quái phát hiện bạn. Mũi tên chỉ về phía quái. Nếu mũi tên chỉ xuống trong TPP, quái ở sau lưng. Chạy tới rồi rẽ qua tường để cắt tầm nhìn. Dấu ? là lúc quái đang tìm kiếm. Tránh vùng bẫy có vòng đỏ.</p>
 <h3>Đọc bản đồ</h3><p>Trắng là bạn, đỏ là quái, xanh ngọc là pha lê, cam là rương, vàng là cổng, hồng là bẫy. Bản đồ chỉ hiện vùng đã khám phá. Khi lạc, dùng Dẫn đường.</p>
 <h3>Điểm và hồi sinh</h3><p>Đúng ngay được 100 điểm. Mỗi lần sai trừ 30, hết giờ trừ 20, tối thiểu 40 điểm cho câu giải đúng. Mỗi cổng cộng 150 điểm. Vàng cũng được tính. Hết máu sẽ về đầu màn và giữ pha lê.</p>
 <h3>Đỡ chóng mặt</h3><p>Chọn góc trên cao 90°, bật Giảm chuyển động và giảm độ nhạy trong Cài đặt. Khi mở câu hỏi, menu hoặc bản đồ lớn, quái và bẫy sẽ dừng.</p>`
 }
 <footer>${!s ? btn("Tập chơi ngay", "training()", "gold") : btn("Tiếp tục", "closeBox()", "gold")}${!s ? back() : btn("Tạm nghỉ", "pauseGame()", "dark")}</footer>`);
  $("panel").className = "manual";
}
function label(id, value) {
  const el = $(id);
  if (el.textContent !== value) el.textContent = value;
}
function update() {
  if (!s) return;
  const on = isTouch();
  const target =
    focusGem !== null ? "Giải mã" : inReach !== -1 ? "Mở rương" : "Dẫn đường";
  const held = s.training;
  label("action", target);
  if ($("action").getAttribute("aria-label") !== target)
    $("action").setAttribute("aria-label", target);
  label("run", aim.sticky ? "Đi bộ" : "Chạy");
  $("run").classList.toggle("on", aim.sticky);
  $("lamp").classList.toggle("on", aim.light);
  $("swap").hidden = cfg.cam !== "TPP";
  label("tactic", topView() ? "Trở về" : "Cao");
  $("tactic").classList.toggle("on", topView());
  $("modeKey").hidden = topView();
  let key =
    (held ? "SÂN TẬP" : "0" + (level + 1) + "　" + titles[level]) +
    "　·　" +
    s.name;
  if ($("status").dataset.k !== key) {
    $("status").dataset.k = key;
    $("status").innerHTML =
      "<div>" +
      esc(s.name) +
      "</div><small>" +
      (held ? "TẬP CHƠI" : "0" + (level + 1) + "　" + titles[level]) +
      "</small>";
  }
  label(
    "points",
    (held ? "" : pack.length + " quái　") +
      "◆ " +
      s.found.length +
      "/" +
      (held ? 1 : 4) +
      (held ? "" : "　★ " + score()),
  );
  label("life", "♥ " + s.hp + "　  ϟ " + Math.ceil(s.stamina ?? 100));
  $("hpbar").style.width = s.hp + "%";
  $("hpbar").style.background = s.hp < 30 ? "#ff5c49" : "#edf9fa";
  $("energybar").style.width = (s.stamina ?? 100) + "%";
  label(
    "buff",
    ["speed", "invis", "ice", "guard"]
      .map((k, i) => (s[k] ? extras[i + 1] + " " + Math.ceil(s[k]) + "s" : ""))
      .filter(Boolean)
      .join(" · "),
  );
  let hint =
    focusGem !== null || inReach !== -1
      ? (on ? "" : "F · ") + target
      : isOpen()
        ? "Cổng đã mở　·　" + (on ? "Theo đốm vàng" : "G để tìm cổng")
        : alerted
          ? "Chạy và rẽ khuất tường"
          : s.tired
            ? "Đang hồi thể lực"
            : !s.moved
              ? on
                ? "Đẩy cần lên để đi tới pha lê"
                : "Giữ W để đến pha lê đầu tiên"
              : tileAt(s.x, s.z) === exitId
                ? "Cần đủ 4 pha lê"
                : routeTime > 0
                  ? "Đi theo đốm sáng vàng"
                  : !on && !topView() && !document.pointerLockElement
                    ? "Bấm hoặc kéo nền để xoay"
                    : "";
  label("hint", held ? "" : hint);
  label(
    "practiceTip",
    !held
      ? ""
      : isOpen()
        ? on
          ? "03　Dẫn đường → kéo cần xuống cổng"
          : "03　Bấm G, sau đó giữ S về cổng"
        : focusGem !== null
          ? on
            ? "02　Chạm Giải mã"
            : "02　Nhấn F để giải mã"
          : on
            ? "01　Đẩy cần bên trái lên"
            : "01　Giữ W đi tới pha lê",
  );
  mapDraw();
}
function compassDraw() {
  let c = $("compass").getContext("2d");
  const ang = (topView() ? 0 : (facing() * 180) / pi) % 360;
  c.clearRect(0, 0, 800, 92);
  c.textAlign = "center";
  c.shadowColor = "#001018";
  c.shadowBlur = 6;
  for (let j = Math.floor(ang / 5) * 5 - 60; j <= ang + 60; j += 5) {
    const d = (j + 720) % 360,
      x = 400 + (j - ang) * 6.2;
    c.fillStyle = d % 45 === 0 ? "#ffdb74" : "#fff";
    c.fillRect(x, 14, 2, d % 15 === 0 ? 14 : 7);
    if (d % 15 === 0) {
      c.font = d % 45 === 0 ? "900 26px system-ui" : "600 19px system-ui";
      c.fillText(
        d % 45 === 0 ? ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][d / 45] : d,
        x,
        54,
      );
    }
  }
  c.fillStyle = "#ffcb44";
  c.beginPath();
  c.moveTo(391, 0);
  c.lineTo(409, 0);
  c.lineTo(400, 13);
  c.fill();
  c.font = "bold 18px system-ui";
  c.fillText(((Math.round(ang) + 360) % 360) + "°", 400, 84);
}
onkeydown = (e) => {
  let k = e.code;
  if (showcase) {
    if (e.repeat) return;
    if (k === "Escape") gallery(-1);
    if (["ArrowRight", "ArrowLeft"].includes(k))
      gallery((viewIndex + (k === "ArrowRight" ? 1 : 14)) % 15);
    return;
  }
  if (!s) return;
  if (paused()) {
    if ($("bagTitle") && (k === "Tab" || k === "Escape") && !e.repeat) {
      e.preventDefault();
      closeBox();
    }
    return;
  }
  if (k.startsWith("Arrow") || k.startsWith("Alt") || k === "Tab")
    e.preventDefault();
  if (e.repeat) return;
  if (k === "KeyM" || (freezeMap && k === "Escape")) {
    toggleMap();
    return;
  }
  if (!playing()) return;
  if (k.startsWith("Alt")) {
    aim.alt = true;
    return;
  }
  const cmd = {
    KeyH: help,
    Escape: pauseGame,
    KeyG: guideMe,
    Tab: backpack,
    KeyF: interact,
    KeyL: lightSwitch,
    KeyV: swapCam,
    KeyC: strategy,
    KeyQ: () => shoulder(-1),
    KeyE: () => shoulder(1),
    Equal: () => zoomStep(0.1),
    Minus: () => zoomStep(-0.1),
  };
  if (cmd[k]) cmd[k]();
  else keys[k] = 1;
};
onkeyup = (e) => {
  keys[e.code] = 0;
  if (e.code.startsWith("Alt")) {
    aim.free = 0;
    aim.alt = false;
  }
};
// A second finger on a touch screen doesn't always synthesize a click.
// Resolve HUD taps on pointer-up, then discard only the matching synthetic click.
const hudTouches = new Map();
let handledTouch = null;
document.addEventListener(
  "pointerdown",
  (e) => {
    handledTouch = null;
    if (e.pointerType !== "touch" || !s || paused()) return;
    let node = e.target.closest(
      "#quick button,#dock button,#top button,#views button,#radar",
    );
    if (node) hudTouches.set(e.pointerId, node);
  },
  true,
);
document.addEventListener("pointercancel", (e) =>
  hudTouches.delete(e.pointerId),
);
document.addEventListener(
  "pointerup",
  (e) => {
    const el = hudTouches.get(e.pointerId);
    hudTouches.delete(e.pointerId);
    if (!el || !s || paused() || !el.isConnected) return;
    const r = el.getBoundingClientRect();
    if (
      e.clientX < r.left - 5 ||
      e.clientX > r.right + 5 ||
      e.clientY < r.top - 5 ||
      e.clientY > r.bottom + 5
    )
      return;
    handledTouch = { el, x: e.clientX, y: e.clientY };
    el.click();
  },
  true,
);
document.addEventListener(
  "click",
  (e) => {
    if (
      e.isTrusted &&
      e.detail > 0 &&
      handledTouch &&
      // A new camera mode can move a different button under the same finger.
      (e.target === handledTouch.el ||
        Math.hypot(e.clientX - handledTouch.x, e.clientY - handledTouch.y) < 12)
    ) {
      handledTouch = null;
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },
  true,
);
function controlDemo(pc) {
  const gesture = pc
    ? '<div class="keyDemo"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></div>'
    : '<div class="padDemo"><i>↑</i></div>';
  return `<div class="miniDemo" aria-label="Ba bước lấy pha lê">
 <div>${gesture}<span>${pc ? "Giữ W" : "Kéo lên"}</span></div><b>›</b>
 <div><svg width="38" height="38" viewBox="0 0 60 60" aria-label="Pha lê"><ellipse cx="30" cy="54" rx="17" ry="3" fill="#f7bb3c"/><path d="M30 2 48 26 30 50 12 26Z" fill="#64fce6"/><path d="M30 2 30 26 12 26Z" fill="#fff"/><path d="M30 50 30 26 48 26Z" fill="#11abb2"/></svg><span>Dừng lại</span></div><b>›</b>
 <div><kbd class="demoButton">${pc ? "F" : "Giải mã"}</kbd><span>${pc ? "Nhấn phím" : "Chạm nút"}</span></div></div>`;
}
