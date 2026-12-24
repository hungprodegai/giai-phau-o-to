// CÂU CHUYỆN DẪN ĐƯỜNG: mỗi bước mở một bộ phận, đặt xe vào đúng tình huống rồi giải thích
// go: bộ phận · aim: chi tiết đặt giữa khung hình · mode: solid | xray | cut | open · cut: [trục, vị trí] · view: [quay, nghiêng] · zoom: <1 là gần hơn · hi: chi tiết tô sáng
// car: trạng thái xe (on, rpm, gear, steer, brake, lamps…) · wave: cho một thứ tự lặp qua lại [biên độ, giây]
export const TOURS = [
  { id: 'xang', vi: 'Từ giọt xăng tới bánh xe', d: 'Sức kéo sinh ra ở đâu và đi đường nào.', steps: [
    { go: 'ftank', mode: 'cut', cut: ['z', 0.45], view: [0.75, 0.3], t: 'Xăng chờ trong bình', p: 'Bình 60 lít nằm dưới gầm, giữa khung xe để tránh va đập. Bơm điện ngâm ngay trong xăng: xăng vừa được bơm đi, vừa làm mát cho bơm.' },
    { go: 'engine/rail', mode: 'open', t: 'Kim phun tán xăng thành sương', p: 'Xăng lên giàn phun với áp suất 3 – 4 bar, gấp đôi lốp xe. Mỗi kim phun chỉ mở vài phần nghìn giây, phun xăng thành sương mịn để dễ cháy.' },
    { go: 'engine', mode: 'cut', cut: ['z', 0.5], view: [-1.2, 0.12], car: { on: 1, rpm: 800 }, t: 'Nổ trong xi-lanh', p: 'Hơi xăng trộn gió bị nén lại rồi bu-gi đánh lửa. Khí nóng nở ra đẩy pít-tông xuống. Hãy nhìn màu trong từng xi-lanh: xanh là hút, tím là nén, cam là nổ, xám là xả.' },
    { go: 'engine/crank', mode: 'solid', view: [-0.95, 0.2], car: { on: 1, rpm: 800 }, t: 'Lên xuống biến thành quay tròn', p: 'Pít-tông chỉ biết chạy lên xuống. Trục khuỷu có các đoạn lệch tâm như bàn đạp xe đạp, nhờ vậy lực đẩy thẳng thành lực quay.' },
    { go: 'clutch', mode: 'open', t: 'Bộ côn nối hoặc ngắt', p: 'Đĩa côn kẹp giữa bánh đà và mâm ép. Nhả chân côn thì đĩa bị ép chặt và quay theo máy. Đạp côn thì đĩa rời ra, bạn sang số được mà máy không tắt.' },
    { go: 'gearbox', mode: 'xray', view: [-1.15, 0.28], car: { on: 1, rpm: 1200, gear: 2 }, t: 'Hộp số đổi mạnh lấy nhanh', p: 'Bánh răng nhỏ kéo bánh răng to thì chậm nhưng khoẻ. Xe đang gài số 2: máy quay 2,26 vòng thì trục ra quay 1 vòng, sức kéo tăng tương ứng.' },
    { go: 'transfer', mode: 'xray', car: { on: 1, rpm: 1400, gear: 3, four: 1 }, t: 'Hộp phân phối chia cho hai cầu', p: 'Đây là thứ xe thường không có. Dây xích dẫn sức quay sang trục trước, để cả bốn bánh cùng kéo khi đường lầy.' },
    { go: 'raxle', mode: 'xray', view: [2.2, 0.35], car: { on: 1, rpm: 1400, gear: 3, steer: 0.8 }, t: 'Vi sai cho hai bánh quay khác nhau', p: 'Khi xe vào cua, bánh ngoài phải chạy quãng dài hơn. Bộ bánh răng ở giữa cầu tự chia tốc độ cho hai bên mà vẫn truyền đủ lực.' },
    { go: 'xe', mode: 'xray', view: [-0.8, 0.3], car: { on: 1, rpm: 1600, gear: 3, four: 1 }, t: 'Bánh xe lăn', p: 'Toàn bộ đường đi của sức kéo, từ máy tới bốn bánh. Mọi bánh răng đang quay đúng tỉ lệ thật, chỉ chiếu chậm lại 40 lần cho mắt kịp nhìn.' },
  ] },
  { id: 'phanh', vi: 'Đạp phanh thì chuyện gì xảy ra?', d: 'Lực ở bàn chân đi tới bốn bánh bằng dầu.', steps: [
    { go: 'pedals', mode: 'solid', view: [-2.5, 0.25], wave: { brake: [1, 2.6] }, hi: 'pedals/brake', t: 'Bàn đạp là một cái đòn bẩy', p: 'Chốt xoay ở trên, thanh đẩy ở gần chốt. Chân bạn đi một đoạn dài, thanh đẩy đi một đoạn ngắn nhưng mạnh gấp khoảng 4 lần.' },
    { go: 'booster', mode: 'cut', cut: ['z', 0.5], view: [-1.25, 0.18], t: 'Bầu trợ lực đẩy giúp chân', p: 'Động cơ hút chân không ở nửa trước của bầu. Khi bạn đạp, gió trời tràn vào nửa sau và đẩy màng cao su, nhân lực lên thêm vài lần nữa.' },
    { go: 'abs', mode: 'open', t: 'ABS giữ cho bánh không trượt', p: 'Nếu bánh sắp bó cứng, tám van điện nhả rồi ép lại dầu hàng chục lần mỗi giây. Nhờ vậy bạn vẫn lái được khi phanh gấp.' },
    { go: 'sys-brakes', mode: 'solid', view: [-0.85, 0.42], t: 'Dầu chạy tới từng bánh', p: 'Dầu không bị nén lại, nên đẩy đầu này là đầu kia nhận lực ngay. Có hai mạch riêng: hỏng một mạch thì mạch kia vẫn phanh được.' },
    { go: 'brR/cal', mode: 'open', t: 'Bánh trước: hai má kẹp một đĩa', p: 'Dầu đẩy pít-tông trong cùm phanh, hai má ép vào hai mặt đĩa. Ma sát biến tốc độ thành nhiệt, đĩa có lỗ gió để toả nhiệt nhanh.' },
    { go: 'brRR', mode: 'open', t: 'Bánh sau: hai guốc nong một trống', p: 'Phanh tang trống nong hai guốc ra ngoài. Loại này rẻ, bền, và tiện gắn phanh tay: dây cáp kéo một cần nhỏ để ép guốc khi đỗ xe.' },
  ] },
  { id: 'lai', vi: 'Xoay vô lăng, bánh xe quay thế nào?', d: 'Từ tay bạn xuống mặt đường.', steps: [
    { go: 'column', mode: 'solid', wave: { steer: [0.8, 6] }, t: 'Trục lái gập được', p: 'Vô lăng không thẳng hàng với thước lái, nên trục phải qua ba khớp chữ thập. Mô-tơ điện gắn trên trục xoay giúp, vì vậy tay bạn nhẹ.' },
    { go: 'rack', mode: 'xray', view: [-2.7, 0.3], aim: 'rack/pinion', zoom: 3, wave: { steer: [0.8, 6] }, t: 'Quay tròn thành đi ngang', p: 'Cuối trục lái là một bánh răng nhỏ ăn khớp với thanh răng dài. Xoay vô lăng một vòng, thanh răng đi ngang chừng 5 cm.' },
    { go: 'hubR', mode: 'solid', view: [0.55, 0.25], wave: { steer: [0.8, 6] }, t: 'Ngõng quay là bản lề của bánh', p: 'Thanh nối kéo hoặc đẩy cái tay đòn phía trước. Cả cụm xoay quanh hai rô-tuyn trên và dưới, bánh xe quay theo.' },
    { go: 'xe', mode: 'solid', view: [-0.3, 0.16], zoom: 0.92, wave: { steer: [1, 7] }, t: 'Bánh phía trong quay nhiều hơn', p: 'Khi rẽ, bánh phía trong đi theo vòng tròn nhỏ hơn nên phải quay gắt hơn. Hình thang của các thanh nối tự lo việc này.' },
  ] },
  { id: 'mat', vi: 'Vì sao máy không bị nóng chảy?', d: 'Lửa trong xi-lanh nóng hơn 2.000 °C.', steps: [
    { go: 'sys-cooling', mode: 'solid', t: 'Một vòng nước khép kín', p: 'Khoảng 8 lít nước chạy vòng: qua máy để lấy nhiệt, ra két để nhả nhiệt, rồi quay lại. Nước có pha chất chống gỉ nên màu xanh.' },
    { go: 'engine/wpump', mode: 'open', car: { on: 1, rpm: 900 }, t: 'Bơm nước đẩy vòng chạy', p: 'Dây đai kéo bơm quay cùng máy. Cánh bơm hất nước từ giữa ra ngoài và đẩy vào thân máy.' },
    { go: 'engine/block/casting', mode: 'cut', cut: ['y', 0.12], view: [-0.9, 0.75], t: 'Nước bao quanh xi-lanh', p: 'Thân máy rỗng bên trong. Khoảng trống quanh bốn xi-lanh gọi là áo nước, chỗ nước lấy nhiệt đi.' },
    { go: 'engine/thermo', mode: 'open', t: 'Van hằng nhiệt biết khi nào nên mở', p: 'Lúc máy nguội, van đóng để máy ấm lên nhanh. Tới 82 °C, cục sáp trong van nở ra và đẩy van mở cho nước ra két.' },
    { go: 'rad', mode: 'open', t: 'Két nước nhả nhiệt cho gió', p: 'Nước chảy qua hàng chục ống dẹt, giữa các ống là lá nhôm mỏng. Gió lùa qua lá nhôm mang nhiệt đi.' },
    { go: 'fans', mode: 'solid', view: [2.6, 0.15], car: { on: 1, rpm: 900 }, t: 'Quạt thổi khi xe đứng yên', p: 'Lúc kẹt xe không có gió, máy tính bật hai quạt điện để hút gió qua két. Bạn sẽ nghe tiếng quạt cả khi đã tắt máy.' },
  ] },
  { id: 'dien', vi: 'Vặn chìa khoá, điện đi đâu?', d: 'Từ ắc-quy tới lúc máy nổ.', steps: [
    { go: 'bat', mode: 'open', t: 'Ắc-quy chứa điện bằng phản ứng hoá học', p: 'Sáu ngăn, mỗi ngăn 2,1 V, nối lại thành 12,6 V. Lúc đề máy, ắc-quy phải nhả ra tới vài trăm am-pe.' },
    { go: 'engine/starter', mode: 'open', t: 'Máy đề quay bánh đà', p: 'Cuộn hút đẩy bánh răng nhỏ ra ăn vào vành răng của bánh đà, rồi mô-tơ quay cả cỗ máy cho tới khi nó tự nổ.' },
    { go: 'engine/coils/coil1', mode: 'open', t: 'Bô-bin nâng 12 V lên hàng chục nghìn vôn', p: 'Hai cuộn dây quấn quanh một lõi sắt. Ngắt điện đột ngột ở cuộn ít vòng thì cuộn nhiều vòng bật ra điện áp rất cao.' },
    { go: 'engine/plugs/plug1', mode: 'open', t: 'Bu-gi bật tia lửa', p: 'Điện áp đủ cao để nhảy qua khe hở chưa tới 1 mm. Tia lửa đó đốt hơi xăng. Mỗi bu-gi đánh lửa vài trăm triệu lần trong đời xe.' },
    { go: 'engine/alt', mode: 'open', car: { on: 1, rpm: 900 }, t: 'Máy phát nuôi lại ắc-quy', p: 'Máy nổ rồi thì dây đai kéo máy phát quay. Nam châm điện quét qua cuộn dây tạo ra điện, nạp lại ắc-quy và nuôi mọi thiết bị.' },
    { go: 'xe', mode: 'solid', view: [-0.42, 0.14], car: { on: 1, rpm: 850, lamps: { pos: 1, head: 1, fog: 1 } }, t: 'Xe đã sẵn sàng', p: 'Đèn, còi, gạt mưa, máy tính đều dùng chung nguồn 12 V. Mỗi thứ có một cầu chì riêng để hỏng cái này không kéo theo cái kia.' },
  ] },
  { id: 'treo', vi: 'Qua ổ gà mà vẫn êm', d: 'Bánh nhún, còn người ngồi thì không.', steps: [
    { go: 'sys-suspension', mode: 'solid', view: [-0.55, 0.2], wave: { bump: [45, 1.6] }, t: 'Bánh xe đi theo mặt đường', p: 'Bánh nhấp nhô còn thân xe đứng yên. Đó là toàn bộ công việc của hệ thống treo.' },
    { go: 'fsR', mode: 'solid', view: [0.35, 0.12], wave: { bump: [45, 1.6] }, t: 'Hai càng chữ A ở phía trước', p: 'Càng trên và càng dưới cùng xoay lên xuống, giữ cho bánh luôn đứng thẳng trên mặt đường. Lò xo đỏ đỡ sức nặng của xe.' },
    { go: 'fsR/coil/damp', mode: 'open', t: 'Giảm xóc dập tắt dao động', p: 'Chỉ có lò xo thì xe sẽ nhún mãi. Trong phuộc, dầu phải chui qua các lỗ rất nhỏ nên chuyển động bị hãm lại.' },
    { go: 'rsR', mode: 'open', t: 'Nhíp lá chở nặng ở phía sau', p: 'Các lá thép xếp chồng, uốn cong khi có tải. Nhíp vừa làm lò xo vừa giữ cầu sau, đơn giản và rất bền.' },
    { go: 'stab', mode: 'open', t: 'Thanh cân bằng chống nghiêng', p: 'Khi vào cua xe muốn nghiêng ra ngoài. Thanh thép này nối hai bánh, bị xoắn lại và kéo thân xe về ngang.' },
  ] },
];
