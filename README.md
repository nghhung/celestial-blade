# Xianxia Sword Moon (Tiên Hiệp · Kiếm · Nguyệt)

Giao diện tiên hiệp (xianxia) cho ứng dụng Claude Desktop (a xianxia night theme for the Claude Desktop app).
Nó vẽ một nền động phía sau khung chat (an animated backdrop behind the chat), đặt các kiếm trận bay lên trên
(flying-sword formations over it) và đổi chữ chờ thành những câu tu tiên (cultivation-style waiting words).
Đây là một mod của Claude Code, một module hook gọi `$.theme.set`, không vá file nhị phân (a Claude Code mod:
a hooks module that calls `$.theme.set`, no binary patching). Terminal và trình soạn thảo không vẽ theme, nên chỉ
hiện ở app desktop và mobile (the terminal and editors draw no theme, so it only shows in the desktop and mobile apps).

## Cài đặt (Install)

Trong một phiên Claude Code ở terminal (in a Claude Code terminal session):

```text
/plugin install xianxia-sword-moon --marketplace nghhung/xianxia-sword-moon
```

Trả lời `y` để thêm marketplace, rồi chọn phạm vi (answer `y` to add the marketplace, then pick a scope).
Theme được áp dụng khi phiên bắt đầu và lại ở mỗi tin nhắn (applied when a session starts and again on every message).

## Cảnh (Scenes)

Đổi bằng `/canh <tên>`, hoặc gõ `/canh` để xoay vòng (switch with `/canh <name>`, or type `/canh` alone to rotate).

| Cảnh (Scene) | Bạn thấy gì (What you see) |
| --- | --- |
| `bien-dem` (Biển Đêm · night sea, mặc định/default) | Trăng trên biển đêm với sóng và gợn ánh trăng, Kim Long (golden dragon), Hỏa Phượng Hoàng (fire phoenix), Tiên Cung Linh Chu (spirit ship) và kiếm tu ngự kiếm (a cultivator on a sword) |
| `tong-mon` (Đại Tông Môn · immortal sect) | Tông môn trên các ngọn núi bay với điện các, cầu treo, suối và cột linh khí, trên biển mây (a sect of floating peaks with halls, rope bridges, a spring and qi pillars above a sea of cloud) |
| `chien-truong` (Chiến Trường · battlefield) | Huyết nguyệt trên dãy kiếm trủng, hai hạm đội đông đảo và đội hình chữ V của kiếm tu (a blood moon over a ridge of planted swords, two massed fleets and V-formations of sword riders) |

## Kiếm trận (Sword formations)

Đổi bằng `/kiem-tran <tên>`, hoặc gõ `/kiem-tran` để xoay vòng (switch with `/kiem-tran <name>`, or type it alone to rotate).
Kiếm trận bay ở mọi cảnh (a formation flies in every scene).

| Kiếm trận (Formation) | Chuyển động (Movement) |
| --- | --- |
| `thanh-phong` (Tam Tài · three talents, mặc định/default) | Ba thanh kiếm xanh ngọc đuổi nhau trên một elip nghiêng (three jade swords chase each other round a tilted ellipse) |
| `tu-tieu` (Cửu Cung Lôi Trận · purple thunder) | Sáu thanh kiếm tím xoay thành vòng, sét nối các mũi kiếm (six violet swords turn in a ring, with lightning between their tips) |
| `hoa-linh` (Chu Tước Liên Hoa · vermilion lotus) | Tám thanh kiếm lửa xòe như cánh sen rồi lần lượt lướt ra (eight fire swords open like lotus petals, then take turns to sweep out) |
| `van-kiem` (Vạn Kiếm Quy Tông · ten thousand swords) | Hai mươi bốn thanh kiếm xoắn vào tâm trận, xoáy rồi tản ra (twenty-four swords spiral into the array, whirl, then scatter) |

## Lệnh khác (Other commands)

- `/xianxia-off` tắt giao diện (turns the look off). `/xianxia-off on` bật lại (brings it back).
- Cảnh và kiếm trận bạn chọn giữ đến khi mod nạp lại; phiên mới bắt đầu với mặc định (your choice lasts until the mod reloads; a new session starts on the defaults).

## Chữ chờ (Waiting words)

Khi Claude đang nghĩ, vòng quay hiện một trong các câu (while Claude thinks, the spinner shows one of):
Đang vận chuyển chu thiên (Circulating the Heavenly Cycle), Đang ngộ đạo chân kinh (Comprehending the True Scripture),
Đang ngưng tụ kiếm khí (Condensing Sword Qi), Đang khai mở linh thức (Awakening the Spirit Sense),
Đang luyện hóa đan dược (Refining the Elixir), Đang diễn hóa kiếm trận (Unfolding the Sword Array).

## Kiếm theo chuột và kiếm trận khi bấm (Cursor sword and click formations)

Trên app desktop, một thanh kiếm đi theo con trỏ, mũi kiếm quay theo hướng di chuyển, và đổi kiểu theo kiếm trận bạn chọn: ngọc, tím, lửa hoặc vàng (on the desktop app a sword follows the pointer, its tip turning the way it moves, and takes the design of the chosen formation: jade, violet, fire or gold).
Mặc định không có kiếm trận. Bấm chuột ở đâu (kể cả trên khung chat), các thanh kiếm tách ra khỏi kiếm theo chuột, bay vào kiếm trận quanh điểm bấm với vòng tròn và lục giác neon, giữ vài giây rồi mờ dần (by default no formation shows; click anywhere, even over the chat, and swords split off the cursor sword and fly into the formation around that point, with a neon ring and hexagon, hold a few seconds, then fade).
Hiệu ứng này chạy bằng shader trên GPU, nên chỉ có trên desktop; mobile và chế độ giảm chuyển động giữ cảnh tĩnh (it runs as a GPU shader, so desktop only; mobile and Reduce Motion keep the plain scene).

## Hiệu ứng sặc sỡ (Vivid effects)

Mọi cảnh đều có thêm (every scene adds): cực quang ba dải màu (three aurora ribbons), mảng sắc tím, ngọc, hồng thở chậm (slow-breathing violet, teal and rose washes), sao nhiều màu lấp lánh (twinkling coloured stars), sao băng (meteors) và linh khí bay lên (rising spirit-qi motes). Khung chat của bạn viền tím, của Claude viền ngọc (your bubble glows violet, Claude's glows jade).

## Ghi chú (Notes)

- Tất cả là tranh vector vẽ từ code; nền được dựng từ `hooks/` khi nạp, không có file ảnh (everything is vector art drawn from code, no image files).
- Một số cảnh khá nặng (lớn nhất khoảng 90.000 ký tự SVG). Nếu máy giật, thử `/canh bien-dem` và kiếm trận nhẹ như `thanh-phong` (some scenes are heavy; if animation stutters, try `/canh bien-dem` and a lighter formation).
- Màu lấy từ `hooks/make-colors.js`, một công cụ sao chép từ skill tạo theme của Claude Code (colors come from a helper copied from Claude Code's theme-authoring skill).

## Giấy phép (License)

MIT. Xem `LICENSE` (see `LICENSE`).
