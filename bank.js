const bank = [];
function add(title, page, hint, rows) {
  for (let [f, a, why, options] of rows)
    bank.push({ title, page, hint, f, a: a.split(";"), why, options });
}
add(
  "Chọn phương trình bậc hai một ẩn.",
  11,
  "Dạng chuẩn có hệ số của x² khác 0.",
  [
    [
      "",
      "B",
      "B có a = 2, b = −3, c = 1.",
      ["3x+5=0", "2x^2-3x+1=0", "x^3-4x=0", "1/x+2=0"],
    ],
    [
      "",
      "C",
      "C có a = −5, b = c = 0.",
      ["0x^2+2x=0", "x^3=1", "-5x^2=0", "1/x^2=3"],
    ],
    [
      "",
      "A",
      "A có a = 1, b = 0, c = 7.",
      ["x^2+7=0", "x+7=0", "x^3+x=0", "x+y=2"],
    ],
  ],
);
add(
  "Đưa về dạng chuẩn rồi nhập a, b, c theo thứ tự. Giữ hệ số x² ở vế trái.",
  11,
  "Chuyển hết sang trái. Hạng tử khuyết có hệ số 0.",
  [
    ["-3x^2+7x-2=0", "-3;7;-2", "Đọc cả dấu của từng hệ số."],
    ["2x^2+1=5x", "2;-5;1", "Chuyển 5x sang trái được −5x."],
    ["4x^2-7=0", "4;0;-7", "Không có hạng tử bậc nhất nên b = 0."],
  ],
);
add(
  "Tìm hai nghiệm thực.",
  12,
  "Đặt x làm nhân tử chung. Đừng chia cả hai vế cho x.",
  [
    ["2x^2-8x=0", "0;4", "2x(x−4) = 0."],
    ["3x^2+9x=0", "0;-3", "3x(x+3) = 0."],
    ["5x^2+2x=0", "0;-2/5", "x(5x+2) = 0."],
  ],
);
add(
  "Đưa về dạng bình phương rồi tìm hai nghiệm.",
  12,
  "Nếu A² = k > 0 thì A = ±√k.",
  [
    ["3x^2-27=0", "3;-3", "Chia 3, ta có x² = 9."],
    ["(x+2)^2=16", "2;-6", "x+2 = ±4."],
    ["x^2-6x=7", "7;-1", "Cộng 9 vào hai vế được (x−3)² = 16."],
  ],
);
add("Tính biệt thức Δ.", 13, "Dùng Δ = b² − 4ac.", [
  ["2x^2-5x+2=0", "9", "25 − 16 = 9."],
  ["3x^2+4x-1=0", "28", "16 + 12 = 28."],
  ["x^2-2x+5=0", "-16", "4 − 20 = −16."],
]);
add(
  "Có bao nhiêu nghiệm thực phân biệt?",
  13,
  "Xét dấu của Δ. Nghiệm kép chỉ tính một lần.",
  [
    ["x^2+2x+5=0", "0", "Δ = −16 < 0."],
    ["9x^2-6x+1=0", "1", "Δ = 36 − 36 = 0."],
    ["4x^2+x-1=0", "2", "Δ = 1 + 16 = 17 > 0."],
  ],
);
add(
  "Dùng công thức nghiệm tìm hai nghiệm.",
  14,
  "Tính (−b ± √Δ) / (2a). Có thể nhập sqrt(2) hoặc √2.",
  [
    ["2x^2-7x+3=0", "3;1/2", "Δ = 25, x = (7 ± 5)/4."],
    ["x^2-4x+2=0", "2+√2;2-√2", "Δ = 8, x = (4 ± √8)/2."],
    ["3x^2+x-2=0", "-1;2/3", "Δ = 25, x = (−1 ± 5)/6."],
  ],
);
add(
  "Nhập nghiệm kép hoặc gõ “vô nghiệm”.",
  14,
  "Δ = 0 thì x = −b/(2a). Δ < 0 thì vô nghiệm.",
  [
    ["4x^2-12x+9=0", "3/2", "Δ = 0, x = 12/8."],
    ["2x^2+x+3=0", "vô nghiệm", "Δ = 1 − 24 < 0."],
    ["x^2+10x+25=0", "-5", "(x+5)² = 0."],
  ],
);
add(
  "Dùng công thức nghiệm thu gọn tìm hai nghiệm.",
  15,
  "b′ = b/2, Δ′ = b′² − ac, x = (−b′ ± √Δ′)/a.",
  [
    ["3x^2-8x+4=0", "2;2/3", "Δ′ = 16 − 12 = 4, x = (4 ± 2)/3."],
    ["2x^2+6x-8=0", "1;-4", "Δ′ = 9 + 16 = 25, x = (−3 ± 5)/2."],
    ["x^2-6x+5=0", "1;5", "Δ′ = 9 − 5 = 4, x = 3 ± 2."],
  ],
);
add(
  "Dùng máy tính cầm tay tìm hai nghiệm, làm tròn đến hàng phần trăm.",
  16,
  "Chọn chế độ phương trình đa thức bậc 2 rồi nhập a, b, c.",
  [
    ["2x^2-3x-7=0", "2.77;-1.27", "x = (3 ± √65)/4."],
    ["x^2+x-3=0", "1.30;-2.30", "x = (−1 ± √13)/2."],
    ["x^2-2x-1=0", "2.41;-0.41", "x = 1 ± √2."],
  ],
);
for (let [w, l] of [
  [5, 8],
  [6, 10],
  [7, 9],
])
  add(
    "Sân đền hình chữ nhật rộng x mét, dài hơn rộng " +
      (l - w) +
      " m, diện tích " +
      w * l +
      " m². Nhập chiều rộng rồi chiều dài (m).",
    17,
    "Lập phương trình diện tích. Chỉ giữ kích thước dương.",
    [
      [
        "",
        w + ";" + l,
        "x(x+" +
          (l - w) +
          ") = " +
          w * l +
          ", tức (x−" +
          w +
          ")(x+" +
          l +
          ") = 0. Loại nghiệm âm.",
      ],
    ],
  );
for (let t of [4, 5, 6])
  add(
    "Pháo sáng được bắn từ mặt đất. Độ cao h (m) sau t giây như sau. Sau bao nhiêu giây pháo trở lại mặt đất?",
    17,
    "Đặt h = 0 và chọn t > 0.",
    [
      [
        "h=" + 5 * t + "t-5t^2",
        String(t),
        "5t(" + t + "−t) = 0. Loại t = 0 vì đó là lúc bắn.",
      ],
    ],
  );
