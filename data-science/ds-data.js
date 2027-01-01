/* B-612 Data Science for CRM, Retention & Loyalty — Day-by-Day Curriculum */
window.DS_LESSONS = [
  // Phase 1: Problem Framing & Data Hygiene (Days 1–4)
  {
    id: 'ds-01', day: 1, phase: 'GĐ 1 • Đặt bài toán & Dữ liệu', emoji: '🎯',
    title: 'Đặt đúng bài toán 2 bước (Redeem → Churn)',
    subtitle: 'Tách rõ 2 model khác nhau trước khi đụng tới dòng code nào',
    duration: '20 phút',
    concept: [
      'Trong Loyalty, **“ai sẽ đổi điểm?”** và **“đổi xong có churn không?”** là **2 bài toán nhị phân (binary classification) hoàn toàn tách biệt**:',
      '- **Model 1 — Redemption Propensity**: Tập khách = *chưa đổi điểm*, Target `y = 1` nếu đổi điểm trong **30 ngày tới** (`0` nếu không).',
      '- **Model 2 — Post-Redemption Churn**: Tập khách = *đã từng đổi điểm*, Target `y = 1` nếu **không quay lại giao dịch/mở app trong 60–90 ngày sau khi đổi điểm**.'
    ],
    formula: 'P(y = 1 | x_t) — Dự đoán sự kiện xảy ra ở cửa sổ tương lai [t, t + Δ] chỉ từ dữ liệu quá khứ [≤ t]',
    deliverable: 'Viết 2 dòng Problem Statement rõ: **Unit (1 dòng = 1 customer_id)**, **Observation date `t`**, **Prediction window `Δ`**.',
    pitfall: 'Gộp chung cả 2 tệp khách (chưa đổi & đã đổi) vào 1 model duy nhất → feature bị nhiễu và không thể ra hành động CRM đúng tệp.',
    quiz: [
      { q: 'Với Model 1 (Redemption Propensity), tập khách nào được đưa vào huấn luyện?', options: ['Tất cả user kể cả người vừa đổi điểm xong', 'Chỉ user chưa đổi điểm tại thời điểm quan sát t', 'Chỉ user đã churn'], answer: 1, explain: 'Muốn dự đoán ai sẽ đổi điểm, tập mẫu tại thời điểm t phải là những người chưa đổi điểm.' },
      { q: 'Tại sao phải định nghĩa rõ cửa sổ thời gian Δ (vd 30 ngày)?', options: ['Để code chạy nhanh hơn', 'Để nhãn y = 0/1 nhất quán, không mơ hồ', 'Vì Python bắt buộc'], answer: 1, explain: 'Không có Δ rõ ràng thì không biết chờ bao lâu để gán nhãn khách không đổi điểm hay không churn.' }
    ],
    practicePrompt: 'Hôm nay là Ngày 1 (Đặt bài toán CRM/Loyalty). Hãy đóng vai Head of Data Science, hỏi mình cách định nghĩa observation date t, prediction window Δ và unit cho 2 bài toán Redemption Propensity & Post-Redemption Churn của công ty mình!'
  },
  {
    id: 'ds-02', day: 2, phase: 'GĐ 1 • Đặt bài toán & Dữ liệu', emoji: '🚨',
    title: 'Tránh bẫy chết người: Target Leakage',
    subtitle: 'Vì sao model điểm cực cao nhưng chạy thật lại sập?',
    duration: '20 phút',
    concept: [
      '**Target Leakage** xảy ra khi bạn vô tình đưa thông tin **chỉ xuất hiện sau thời điểm `t` hoặc sau khi sự kiện đã xảy ra** vào feature.',
      'Ví dụ kinh điển trong Loyalty:',
      '- Đưa biến `voucher_used_count` hoặc `last_redeem_date` của *cả tháng sau* vào dự đoán xem khách có đổi điểm tháng sau không.',
      '- Đưa biến `days_since_last_order` tính tại *hôm nay* thay vì tính lùi về đúng *ngày quan sát `t`*.'
    ],
    formula: 'Quy tắc vàng: Mọi feature phải có timestamp ≤ t (Point-in-time correctness)',
    deliverable: 'Rà soát danh sách 10 cột dữ liệu và gắn cờ `[SAFE]` / `[LEAKAGE]` cho từng cột.',
    pitfall: 'Thấy AUC vọt lên `0.97` tưởng model xịn — thật ra 90% là do rò rỉ dữ liệu tương lai!',
    quiz: [
      { q: 'Feature nào sau đây bị Target Leakage khi dự đoán churn 60 ngày tới từ ngày t?', options: ['Số lần mở app 30 ngày trước t', 'Số ngày kể từ đơn cuối tính đến cuối tháng t+2', 'Số dư điểm hiện tại tại ngày t'], answer: 1, explain: 'Dùng dữ liệu đến t+2 là nhìn trước tương lai sau ngày quan sát t.' },
      { q: 'Dấu hiệu dễ nhận biết nhất của Target Leakage khi demo với DS là gì?', options: ['AUC quá thấp (~0.51)', 'AUC cao bất thường (0.95–0.99) và 1 feature chiếm gần hết importance', 'Model chạy chậm'], answer: 1, explain: 'Một biến rò rỉ thường ăn luôn 80–95% feature importance và đẩy AUC cao giả tạo.' }
    ],
    practicePrompt: 'Ngày 2 (Target Leakage): Hãy đưa cho mình 5 ví dụ feature loyalty thực tế, để mình đoán cái nào bị Leakage và giải thích tại sao nhé!'
  },
  {
    id: 'ds-03', day: 3, phase: 'GĐ 1 • Đặt bài toán & Dữ liệu', emoji: '🧹',
    title: '5 bước Data Hygiene trước khi làm Feature',
    subtitle: 'Dữ liệu sạch ăn đứt thuật toán phức tạp',
    duration: '20 phút',
    concept: [
      'Trước khi gửi bảng dữ liệu cho DS, luôn kiểm tra nhanh 5 điểm:',
      '1. **Row count & Grain**: Có bị trùng `customer_id` không?',
      '2. **Nulls / Missing**: Khách mới (chưa từng mua) để `null` hay điền `0`? (Khác nghĩa lắm!)',
      '3. **Date continuity**: Có ngày nào pipeline ETL bị gãy / rớt log không?',
      '4. **Outliers**: Tài khoản test, đại lý/bot mua 500 đơn/tháng cần lọc riêng.',
      '5. **Class balance**: Tỷ lệ đổi điểm / churn đang là 2% hay 30%?'
    ],
    formula: 'Missing Not At Random: NaN ở `days_since_last_redeem` = chưa từng đổi điểm (rất giàu thông tin!)',
    deliverable: 'Tạo checklist 5 bước Data Quality đính kèm mọi bảng feature gửi team DS.',
    pitfall: 'Điền bừa `mean` vào `days_since_last_redeem` của người chưa từng đổi điểm → làm hỏng hoàn toàn tín hiệu hành vi.',
    quiz: [
      { q: 'Với người chưa từng đổi điểm, nên xử lý `days_since_last_redeem` thế nào?', options: ['Xóa luôn user đó', 'Tạo flag `has_redeemed_before = 0` + giữ giá trị riêng (vd -1/sentinel hoặc median có flag)', 'Điền bằng số ngày trung bình rồi bỏ qua'], answer: 1, explain: 'Tách cờ hành vi giúp model hiểu đúng khác biệt giữa “lâu chưa đổi” và “chưa từng đổi”.' },
      { q: 'Tài khoản nhân viên / bot test trong bảng loyalty nên làm gì?', options: ['Để nguyên cho nhiều dòng', 'Loại bỏ trước khi tính feature và train model', 'Đổi tên ID'], answer: 1, explain: 'Nhiễu hành vi bot/nội bộ làm lệch ngưỡng phân loại và feature importance.' }
    ],
    practicePrompt: 'Ngày 3 (Data Hygiene): Mình đang chuẩn bị gửi bảng loyalty cho team DS. Hãy hỏi mình 5 câu kiểm định chất lượng dữ liệu để soi lỗi ẩn trước khi bàn giao!'
  },
  {
    id: 'ds-04', day: 4, phase: 'GĐ 1 • Đặt bài toán & Dữ liệu', emoji: '📊',
    title: 'Baseline & Tỷ lệ mất cân bằng lớp (Imbalanced)',
    subtitle: 'Vì sao không bao giờ báo cáo Accuracy cho CRM?',
    duration: '20 phút',
    concept: [
      'Nếu chỉ **5% khách đổi điểm**, một model “đoán bừa tất cả = 0” vẫn đạt **Accuracy 95%** — nhưng vô dụng hoàn toàn!',
      'Thay vào đó, CRM & DS dùng 3 thước đo thực chiến:',
      '- **PR-AUC / ROC-AUC**: khả năng xếp hạng ai dễ đổi/churn hơn.',
      '- **Precision@Top K%**: Trong **Top 10% khách điểm cao nhất**, có bao nhiêu % thực sự đổi/churn?',
      '- **Lift@Top 10%**: Cao gấp mấy lần so với gửi campaign đại trà ngẫu nhiên?'
    ],
    formula: 'Lift@10% = (Tỷ lệ y=1 trong Top 10% model chọn) / (Tỷ lệ y=1 trung bình toàn tệp)',
    deliverable: 'Thống nhất với DS KPI đánh giá model bằng **Lift@Top 10–20%** gắn với ngân sách push/voucher.',
    pitfall: 'Trình bày với sếp “model đạt Accuracy 92%” trong khi baseline ngẫu nhiên đã 91% rồi.',
    quiz: [
      { q: 'Tệp chỉ 4% khách churn. Model báo Accuracy 96%. Nhận định đúng?', options: ['Model cực kỳ xuất sắc', 'Chưa nói lên được gì — cần xem Lift / Precision@Top K / PR-AUC', 'Nên triển khai ngay cho toàn tệp'], answer: 1, explain: 'Với dữ liệu lệch lớp (imbalanced), Accuracy bị đánh lừa nặng.' },
      { q: 'Lift@10% = 3.0 nghĩa là gì?', options: ['Model chạy nhanh gấp 3', 'Nhắm vào Top 10% theo model sẽ bắt được tỷ lệ khách mục tiêu cao gấp 3 lần chọn ngẫu nhiên', 'Lợi nhuận tự động tăng 300%'], answer: 1, explain: 'Lift đo trực tiếp hiệu quả xếp hạng so với chiến dịch đại trà.' }
    ],
    practicePrompt: 'Ngày 4 (Metrics & Lift): Hãy cho mình 1 tình huống campaign loyalty với ngân sách voucher giới hạn để mình tính & giải thích Lift@Top 10% cho sếp!'
  },

  // Phase 2: Feature Engineering cho Loyalty & Retention (Days 5–8)
  {
    id: 'ds-05', day: 5, phase: 'GĐ 2 • Feature Engineering', emoji: '🧱',
    title: 'Khung RFM+P cho bài toán Đổi điểm',
    subtitle: 'Từ RFM cổ điển nâng cấp lên tín hiệu Loyalty thực chiến',
    duration: '25 phút',
    concept: [
      'Ngoài **R (Recency), F (Frequency), M (Monetary)**, bài toán *Redemption Propensity* sống nhờ nhóm **P (Points & Engagement)**:',
      '- `point_balance`: số dư điểm hiện có.',
      '- `points_to_min_reward_ratio`: **số điểm / mốc quà nhỏ nhất** (rất mạnh — chạm ngưỡng ≥ 1.0 là thôi thúc đổi!).',
      '- `points_expiring_30d`: điểm sắp hết hạn trong 30 ngày tới.',
      '- `reward_page_views_14d`: số lần vào xem trang đổi quà mà chưa bấm đổi.'
    ],
    formula: 'ratio = current_points / min_reward_threshold (≥ 1.0 = “đủ điều kiện đổi”)',
    deliverable: 'Liệt kê 8–12 feature RFM+P ưu tiên cao nhất kèm giả thuyết kinh doanh (tại sao nó dự đoán được đổi điểm?).',
    pitfall: 'Chỉ đưa số dư điểm thô (`point_balance`) mà quên tỷ lệ so với mốc quà rẻ nhất.',
    quiz: [
      { q: 'Tại sao `points_to_min_reward_ratio` thường mạnh hơn `point_balance` thô?', options: ['Vì số nhỏ hơn', 'Vì nó đo đúng việc khách đã ĐỦ ĐIỂM ĐỔI QUÀ hay chưa theo phân hạng/kênh', 'Vì dễ lưu SQL hơn'], answer: 1, explain: 'Khách có 90 điểm nhưng mốc quà 100 điểm khác hẳn khách có 90 điểm và mốc quà 50 điểm.' },
      { q: 'Feature nào phản ánh rõ “ý định sắp đổi điểm” (intent)?', options: ['Giới tính khách', 'Số lần mở trang đổi quà trong 14 ngày gần nhất', 'Năm sinh'], answer: 1, explain: 'Hành vi intent gần thời điểm t luôn có sức dự báo rất cao.' }
    ],
    practicePrompt: 'Ngày 5 (Feature RFM+P): Mình sẽ liệt kê thử 5 feature từ dữ liệu loyalty hiện có của tụi mình, bạn phản biện và gợi ý thêm 3 feature “ăn tiền” hơn giúp mình nhé!'
  },
  {
    id: 'ds-06', day: 6, phase: 'GĐ 2 • Feature Engineering', emoji: '⏱️',
    title: 'Multi-window & Trend Features (Gia tốc hành vi)',
    subtitle: 'Khách đang nóng lên hay nguội dần trước khi rời bỏ?',
    duration: '25 phút',
    concept: [
      'Một con số tổng (lifetime) giấu mất **xu hướng**. DS luôn tạo feature theo **nhiều cửa sổ (7d / 30d / 90d)** rồi tính **tỷ số xu hướng (trend ratio)**:',
      '- `tx_count_30d / (tx_count_90d / 3)`: < 1 nghĩa là tần suất mua đang **giảm tốc** (cảnh báo churn sớm!).',
      '- `days_between_orders_slope`: khoảng cách giữa 2 đơn liên tiếp đang **dãn ra**.',
      '- `app_open_7d_vs_30d`: tương tác đột ngột tăng hay tụt.'
    ],
    formula: 'velocity_ratio = metric_30d / ((metric_90d / 3) + ε)',
    deliverable: 'Chuyển ít nhất 4 feature tĩnh thành **feature xu hướng (30d vs 90d)**. ',
    pitfall: 'Quên cộng `ε` nhỏ (hoặc xử lý chia cho 0) ở mẫu số `metric_90d = 0`.',
    quiz: [
      { q: 'Nếu `tx_count_30d / (tx_count_90d / 3) = 0.3`, ý nghĩa CRM là gì?', options: ['Khách đang tăng tốc mua gấp 3', 'Tần suất mua tháng gần nhất chỉ còn 30% so với trung bình 3 tháng — dấu hiệu nguội dần', 'Khách mới đăng ký'], answer: 1, explain: 'Tỷ số < 1 báo hiệu hành vi đang chậm lại rõ rệt.' },
      { q: 'Vì sao phải thêm ε nhỏ vào mẫu số?', options: ['Để tránh lỗi chia cho 0 (inf/NaN)', 'Để tăng AUC', 'Không cần thiết'], answer: 0, explain: 'Khách không có giao dịch 90 ngày trước sẽ làm mẫu số = 0.' }
    ],
    practicePrompt: 'Ngày 6 (Trend Features): Hãy giúp mình biến 3 chỉ số loyalty (mở app, giao dịch, tích điểm) thành các feature xu hướng 7d/30d/90d chuẩn chỉnh để đưa vào brief cho DS!'
  },
  {
    id: 'ds-07', day: 7, phase: 'GĐ 2 • Feature Engineering', emoji: '🔄',
    title: 'Features chuyên biệt cho “Post-Redemption Churn”',
    subtitle: 'Vì sao có nhóm khách đổi điểm xong là… bốc hơi luôn?',
    duration: '25 phút',
    concept: [
      'Hiện tượng **“Hit-and-Run Redeemer”** cực kỳ phổ biến trong Loyalty! Những feature phân biệt khách *đổi xong gắn bó tiếp* vs *đổi xong churn*:',
      '- `pct_points_drained`: đổi sạch **90–100% số điểm** hay vẫn chừa lại số dư (goal gradient)?',
      '- `time_to_first_redeem`: vừa tham gia đã săn đổi ngay hay tích lũy lâu mới đổi?',
      '- `redeem_reward_type`: đổi **voucher giảm đơn sau** (kéo quay lại!) vs **quà hiện vật / e-voucher ngoài hệ sinh thái** (rủi ro churn cao!).',
      '- `had_paid_tx_after_redeem_7d`: có đơn trả tiền nào nối tiếp ngay không?'
    ],
    formula: 'pct_points_drained = points_spent_on_redeem / (point_balance_before + ε)',
    deliverable: 'Tạo bộ **6 feature riêng cho Model 2 (Post-Redemption Churn)** xoáy vào tâm lý “trống điểm” và loại phần thưởng.',
    pitfall: 'Dùng y nguyên bộ feature của Model 1 cho Model 2 mà bỏ sót loại quà & tỷ lệ cạn điểm.',
    quiz: [
      { q: 'Loại hành vi đổi quà nào thường có nguy cơ churn sau đổi điểm cao nhất?', options: ['Đổi voucher giảm giá cho đơn hàng kế tiếp tại thương hiệu', 'Đổi sạch 100% điểm lấy thẻ quà tặng bên thứ ba', 'Đổi nâng hạng hội viên'], answer: 1, explain: 'Số dư về 0 + lợi ích nằm ngoài hệ sinh thái làm mất động lực quay lại.' },
      { q: 'Khái niệm “Goal Gradient Effect” gợi ý giải pháp CRM nào sau khi khách đổi điểm?', options: ['Tắt hết thông báo 60 ngày', 'Thưởng lại 1 lượng điểm nhỏ khởi đầu / nhiệm vụ ngắn để tránh cảm giác “về 0”', 'Khóa tài khoản'], answer: 1, explain: 'Khi khách thấy mình đã có sẵn điểm khởi động cho mốc tiếp theo, tỷ lệ quay lại cao hơn.' }
    ],
    practicePrompt: 'Ngày 7 (Post-Redemption Churn): Hãy cùng mình brainstorm 5 giả thuyết tại sao khách của tụi mình đổi điểm xong lại churn, và thiết kế feature tương ứng cho từng giả thuyết!'
  },
  {
    id: 'ds-08', day: 8, phase: 'GĐ 2 • Feature Engineering', emoji: '📝',
    title: 'Viết Feature Spec Table chuẩn bàn giao DS',
    subtitle: 'Giao tiếp bằng ngôn ngữ DS mà vẫn giữ hồn CRM',
    duration: '20 phút',
    concept: [
      'Khi gửi DS, mỗi feature nên có đủ **5 cột chuẩn**:',
      '1. `feature_name` (snake_case, rõ nghĩa: `pts_expiring_30d`)',
      '2. `window` (7d / 30d / 90d / lifetime tính đến `t`)',
      '3. `sql_logic` (mô tả cách tính + xử lý null)',
      '4. `business_hypothesis` (kỳ vọng chiều tác động `+` hoặc `-`)',
      '5. `leakage_check` (`SAFE` — xác nhận chỉ dùng `timestamp ≤ t`)'
    ],
    formula: 'Domain Hypothesis → Clean Feature Spec → Faster, Cleaner Model Iteration',
    deliverable: 'Hoàn thiện 1 bảng mẫu 10 feature sẵn sàng họp kickoff với team Data Science.',
    pitfall: 'Gửi file Excel tên cột mơ hồ kiểu `diem_1`, `tong_2` không ghi cửa sổ thời gian → DS hiểu sai, build model trật.',
    quiz: [
      { q: 'Cột nào trong Feature Spec giúp phát hiện sớm biến vô lý khi xem Feature Importance?', options: ['Màu sắc ô Excel', 'business_hypothesis (chiều tác động kỳ vọng +/-)', 'Tên người gõ'], answer: 1, explain: 'Nếu giả thuyết là (+) nhưng SHAP lại âm nặng, bạn biết ngay cần soi bug dữ liệu hoặc leakage.' },
      { q: 'Tên feature nào chuẩn mực nhất?', options: ['tx_30d', 'tx_count_completed_30d', 'Cot_moi_1'], answer: 1, explain: 'Tên rõ loại metric, trạng thái (completed) và cửa sổ thời gian (30d).' }
    ],
    practicePrompt: 'Ngày 8 (Feature Spec): Hãy review thử 3 dòng feature mình định ghi vào spec bàn giao team DS và chấm điểm xem đã đủ rõ chưa!'
  },

  // Phase 3: Modeling & Feature Importance (Days 9–12)
  {
    id: 'ds-09', day: 9, phase: 'GĐ 3 • Modeling & Feature Importance', emoji: '⚖️',
    title: 'Logistic Regression vs Tree Models (XGBoost/LightGBM)',
    subtitle: 'Khi nào cần giải thích đơn giản, khi nào cần độ chính xác cao?',
    duration: '20 phút',
    concept: [
      'Với dữ liệu dạng bảng (tabular CRM), bạn KHÔNG cần Deep Learning — 2 vũ khí chính là:',
      '- **Logistic Regression**: Baseline cực nhanh, đọc hệ số dễ (`Odds Ratio`), dễ giải thích cho sếp.',
      '- **XGBoost / LightGBM (Gradient Boosted Trees)**: Tự bắt được quan hệ **phi tuyến** và **tương tác biến** (VD: *điểm sắp hết hạn* **AND** *lâu chưa mở app*), thường mạnh nhất trên dữ liệu Loyalty.'
    ],
    formula: 'Luôn build Baseline (Logistic Regression) trước → so với LightGBM / XGBoost',
    deliverable: 'Biết đặt câu hỏi đúng khi DS trình bày model: *“So với Logistic baseline thì tăng Lift bao nhiêu?”*',
    pitfall: 'Nhảy thẳng vào model phức tạp hoặc mạng nơ-ron khi dữ liệu bảng chỉ cần LightGBM.',
    quiz: [
      { q: 'Vì sao XGBoost/LightGBM thường vượt Logistic Regression ở dữ liệu Loyalty?', options: ['Vì không cần dữ liệu sạch', 'Vì tự bắt được tương tác phi tuyến giữa nhiều feature (vd ngưỡng đổi quà × recency)', 'Vì luôn chạy không bao giờ overfit'], answer: 1, explain: 'Hành vi người dùng thường có ngưỡng gãy (threshold) mà cây quyết định xử lý rất tốt.' },
      { q: 'Tại sao vẫn nên giữ Logistic Regression làm baseline?', options: ['Để dễ so sánh mức cải thiện thật của model phức tạp & kiểm tra sanity', 'Vì bắt buộc về pháp lý', 'Để làm chậm dự án'], answer: 0, explain: 'Nếu LightGBM chỉ hơn baseline 0.005 AUC thì không nhất thiết đánh đổi độ phức tạp.' }
    ],
    practicePrompt: 'Ngày 9 (Chọn Model): Hãy giải thích cho mình như một CRM Manager cách so sánh kết quả Logistic Regression và LightGBM khi DS mang 2 bảng score qua họp!'
  },
  {
    id: 'ds-10', day: 10, phase: 'GĐ 3 • Modeling & Feature Importance', emoji: '🧭',
    title: '3 loại Feature Importance (và cái nào dễ bị lừa nhất)',
    subtitle: 'Gain / Split vs Permutation vs SHAP',
    duration: '25 phút',
    concept: [
      'Đừng tin mù một biểu đồ Feature Importance! Có 3 cách tính khác nhau:',
      '1. **Built-in Gain / Split (XGBoost)**: Nhanh, nhưng thiên vị biến có nhiều giá trị khác nhau (high cardinality như `zip_code`, `id`).',
      '2. **Permutation Importance**: Xáo trộn 1 cột trên **tập test** xem AUC tụt bao nhiêu → phản ánh sức đóng góp thật.',
      '3. **SHAP Values**: Vừa cho biết **độ quan trọng toàn cục**, vừa cho biết **chiều tác động (+ hay -)** và giải thích tới **từng khách hàng cụ thể**!'
    ],
    formula: 'SHAP(i) = đóng góp thực của feature i vào xác suất dự đoán của khách hàng đó',
    deliverable: 'Yêu cầu team DS xuất **Permutation Importance + SHAP summary plot** (không chỉ mỗi `split` mặc định).',
    pitfall: 'Nhầm tưởng “feature quan trọng” = “nguyên nhân nhân quả” (correlation ≠ causation).',
    quiz: [
      { q: 'Điểm yếu lớn nhất của built-in Split Importance trong cây quyết định?', options: ['Không chạy được với số nguyên', 'Thiên vị các biến có nhiều giá trị rời rạc (high cardinality)', 'Quá chậm'], answer: 1, explain: 'Cây dễ chọn biến có nhiều điểm cắt để chia nhánh dù chưa chắc giúp tổng quát hóa tốt trên tập test.' },
      { q: 'Ưu điểm lớn nhất của SHAP đối với CRM team là gì?', options: ['Giúp biết cả độ lớn lẫn CHIỀU tác động (+ tăng hay - giảm churn) cho từng user', 'Tự động gửi email', 'Làm sạch dữ liệu tự động'], answer: 0, explain: 'Feature importance thường không nói rõ biến đó kéo xác suất lên hay xuống.' }
    ],
    practicePrompt: 'Ngày 10 (Feature Importance & SHAP): Hãy giả lập 1 biểu đồ SHAP cho bài toán Post-Redemption Churn để mình tập đọc hiểu và rút ra 3 insight CRM!'
  },
  {
    id: 'ds-11', day: 11, phase: 'GĐ 3 • Modeling & Feature Importance', emoji: '⏳',
    title: 'Time-based Split (Cấm chia ngẫu nhiên!)',
    subtitle: 'Kiểm chứng model giống đúng cách chạy thật ngoài đời',
    duration: '20 phút',
    concept: [
      'Với dữ liệu thời gian (CRM/Loyalty), nếu bạn dùng **`train_test_split` ngẫu nhiên**, model sẽ học cả dữ liệu tháng 12 để đoán tháng 10 → sai thực tế!',
      'Chuẩn đúng phải là **Time-based Split (Out-of-Time validation)**:',
      '- **Train**: Tháng 1 → Tháng 8',
      '- **Validation**: Tháng 9',
      '- **Test (OOT)**: Tháng 10–11 (không đụng vào lúc tune!)'
    ],
    formula: 'Train [t₀ … t₁] → Validate [t₁+1 … t₂] → Test OOT [t₂+1 … t₃]',
    deliverable: 'Hỏi DS 1 câu cực chất: *“Bạn split random hay split theo thời gian (OOT)?”*',
    pitfall: 'Quên seasonality (Tết, Black Friday, mega sale 11.11) khi đánh giá model.',
    quiz: [
      { q: 'Vì sao dữ liệu Loyalty cần Time-based Split thay vì random split?', options: ['Vì ngoài đời ta luôn dùng quá khứ dự đoán tương lai, random split làm rò rỉ thông tin mùa vụ', 'Vì code ngắn hơn', 'Để tăng kích thước tập test'], answer: 0, explain: 'Random split trộn lẫn các tháng nên kết quả validation thường ảo cao hơn thực tế chạy thật.' },
      { q: 'Nếu tháng Test rơi đúng đợt Mega Sale 11.11 thì nên lưu ý gì?', options: ['Bỏ luôn kết quả', 'Ghi chú rõ yếu tố seasonality và kiểm tra thêm ở 1 tháng bình thường', 'Tắt feature số tiền'], answer: 1, explain: 'Hành vi đổi điểm/mua sắm lệch mạnh vào mùa siêu sale.' }
    ],
    practicePrompt: 'Ngày 11 (Validation): Hãy hỏi mình cách chia Train/Val/Test OOT cho 12 tháng dữ liệu loyalty nếu mình muốn dự đoán churn trong 60 ngày tới!'
  },
  {
    id: 'ds-12', day: 12, phase: 'GĐ 3 • Modeling & Feature Importance', emoji: '🧪',
    title: 'Đừng nhầm Feature Importance với Actionability!',
    subtitle: 'Phân loại biến: Tác động được vs Không tác động được',
    duration: '20 phút',
    concept: [
      'Trong bộ **Feature Importance** bạn giao lại cho DS & sếp CRM, hãy chia rõ 2 nhóm:',
      '- **Static / Uncontrollable** (tuổi, thành phố, ngày đăng ký): giúp **phân khúc nhắm chọn (targeting)**, không đổi được.',
      '- **Actionable / Levers** (điểm sắp hết hạn, loại quà hiển thị, ngưỡng điểm còn thiếu, nhắc nhở trước ngày hết hạn): dùng để **thiết kế can thiệp CRM (treatment)**!'
    ],
    formula: 'Model Importance × Business Actionability = Roadmap Campaign Quý Tới',
    deliverable: 'Gắn nhãn `[TARGETING]` vs `[ACTIONABLE LEVER]` vào Top 10 feature quan trọng nhất.',
    pitfall: 'Dồn sức tối ưu 1 biến mô tả mà CRM không thể tác động (VD: tuổi khách hàng).',
    quiz: [
      { q: 'Feature nào là “Actionable Lever” cho chiến dịch chống churn sau đổi điểm?', options: ['Năm sinh khách hàng', 'Số điểm thưởng khởi động được hoàn lại ngay sau khi đổi quà', 'Mã vùng điện thoại'], answer: 1, explain: 'CRM có thể thiết kế cơ chế hoàn điểm nhỏ / nhiệm vụ kế tiếp để tác động trực tiếp.' },
      { q: 'Biến không tác động được (như kênh đăng ký) vẫn có ích gì?', options: ['Vô dụng, xóa hết', 'Giúp chọn đúng tệp khách để ưu tiên ngân sách giữ chân', 'Tự động giảm churn'], answer: 1, explain: 'Biến tĩnh rất tốt cho phân khúc & targeting.' }
    ],
    practicePrompt: 'Ngày 12 (Actionability): Mình sẽ đưa ra 4 feature top đầu (tuổi, tỷ lệ rút điểm, ngày hết hạn điểm, loại quà), cùng mình phân loại và đề xuất 1 campaign cho mỗi biến actionable nhé!'
  },

  // Phase 4: Production, A/B Test & DS Handover (Days 13–16)
  {
    id: 'ds-13', day: 13, phase: 'GĐ 4 • Thực thi & Bàn giao DS', emoji: '🐍',
    title: 'Đọc hiểu khung Python pipeline (không cần code giỏi)',
    subtitle: 'Hiểu 4 bước cốt lõi từ SQL → Feature → Model → SHAP',
    duration: '25 phút',
    concept: [
      'Bạn chỉ cần đọc hiểu & sửa nhẹ **1 khung pipeline 4 bước** để tự chạy POC trước khi bàn giao DS:',
      '1. `df = pd.read_csv(...)` → chạy 5 bước Data Hygiene.',
      '2. `X, y = df[features], df["target"]` → **time-based split**.',
      '3. `model.fit(X_train, y_train)` (`LogisticRegression` → `LightGBM`).',
      '4. `shap.TreeExplainer(model).shap_values(X_test)` → xuất bảng Feature Importance.'
    ],
    formula: 'SQL (tính feature đúng point-in-time) → Python POC → DS Production',
    deliverable: 'Lưu sẵn 1 template notebook POC ngắn để thử nghiệm feature mới trong 15 phút.',
    pitfall: 'Cố học thuộc cú pháp Python dài lê thê thay vì hiểu rõ luồng dữ liệu & logic chống leakage.',
    quiz: [
      { q: 'Thứ tự đúng của 1 pipeline POC trong Python là:', options: ['Fit model → Split → Load data → SHAP', 'Load & Hygiene → Time Split → Fit Baseline & LightGBM → Evaluate & SHAP', 'SHAP → Split → Hygiene'], answer: 1, explain: 'Luôn kiểm tra dữ liệu và tách thời gian trước khi train.' },
      { q: 'Trong vai trò CRM Manager phối hợp DS, kỹ năng nào đem lại ROI cao nhất?', options: ['Tự viết thuật toán gradient boosting từ đầu bằng C++', 'Hiểu sâu dữ liệu Loyalty, thiết kế feature chuẩn point-in-time và đọc hiểu SHAP/Lift', 'Thiết kế slide màu mè'], answer: 1, explain: 'Giá trị độc nhất của CRM là domain insight + kiểm chứng giả thuyết.' }
    ],
    practicePrompt: 'Ngày 13 (Python POC): Hãy viết cho mình 1 đoạn code mẫu cực ngắn (dưới 30 dòng, dùng LightGBM + SHAP + Time Split) và giải thích từng dòng bằng tiếng Việt đơn giản!'
  },
  {
    id: 'ds-14', day: 14, phase: 'GĐ 4 • Thực thi & Bàn giao DS', emoji: '🧪',
    title: 'Kiểm chứng thật bằng A/B Test (Holdout Group)',
    subtitle: 'Model dự đoán đúng ≠ Campaign tạo thêm doanh thu (Incrementality)!',
    duration: '20 phút',
    concept: [
      'Một model chỉ nói **ai có xác suất đổi/churn**, còn **campaign CRM có thực sự kéo họ quay lại không** phải đo bằng **Holdout / Control Group**:',
      '- Lấy Top 20% khách nguy cơ churn cao nhất → chia ngẫu nhiên **80% Treatment (gửi ưu đãi giữ chân)** vs **20% Control (không gửi)**.',
      '- **Incremental Lift** = `Retention(Treatment) - Retention(Control)`.'
    ],
    formula: 'Incremental Value = (Retention_T - Retention_C) × Margin − Chi phí Voucher/Push',
    deliverable: 'Thêm 1 mục **Holdout Design (10–20% control)** vào mọi kế hoạch triển khai model.',
    pitfall: 'Gửi voucher cho cả 100% Top 20% rồi khoe “70% không churn!” mà không biết nếu không gửi thì bao nhiêu % tự ở lại.',
    quiz: [
      { q: 'Nhóm Control (Holdout) dùng để làm gì?', options: ['Để tiết kiệm code', 'Để đo đúng hiệu quả TĂNG THÊM thật sự của chiến dịch CRM (incrementality)', 'Để cho sếp xem biểu đồ đẹp'], answer: 1, explain: 'Không có control group, bạn không phân biệt được khách tự quay lại và khách quay lại nhờ voucher.' },
      { q: 'Nếu Treatment giữ chân 40%, Control giữ chân 38%, Incremental Lift là:', options: ['40%', '2 điểm phần trăm (+2pp)', '78%'], answer: 1, explain: '40% - 38% = +2pp; sau đó so tiếp với chi phí ưu đãi xem có lời không.' }
    ],
    practicePrompt: 'Ngày 14 (A/B Test & Incrementality): Hãy hỏi mình cách thiết kế nhóm Holdout cho chiến dịch giữ chân khách sau đổi điểm sao cho sếp dễ duyệt!'
  },
  {
    id: 'ds-15', day: 15, phase: 'GĐ 4 • Thực thi & Bàn giao DS', emoji: '📦',
    title: 'Đóng gói bộ bàn giao chuẩn cho team Data Science',
    subtitle: 'Handover Pack 1 trang khiến DS đọc vào thích ngay',
    duration: '20 phút',
    concept: [
      'Gói bàn giao hoàn chỉnh của team bạn sang DS gồm **5 mục ngắn gọn**:',
      '1. **Problem Framing**: Unit, `t`, `Δ`, định nghĩa nhãn `y = 1` cho cả 2 model.',
      '2. **Data Dictionary & Leakage Audit**: nguồn bảng SQL + cột nào SAFE / loại bỏ.',
      '3. **Feature Importance Ranking**: Top 15 feature từ POC (SHAP + Permutation) kèm `business_hypothesis`.',
      '4. **Baseline Performance**: Lift@10%, PR-AUC trên tập OOT.',
      '5. **Action Plan**: Nhóm nào gửi voucher gì + Holdout %. '
    ],
    formula: 'Clear Handover Pack = Rút ngắn 50% thời gian qua lại giữa CRM & DS',
    deliverable: 'Tạo 1 file template Handover Pack 1 trang dùng lại cho mọi model năm 2027.',
    pitfall: 'Chỉ gửi duy nhất 1 ảnh chụp biểu đồ feature importance mà không có định nghĩa `y`, `t`, `Δ` và SQL logic.',
    quiz: [
      { q: 'Mục nào dễ bị bỏ quên nhất khi CRM bàn giao DS?', options: ['Tiêu đề slide', 'Định nghĩa chính xác point-in-time `t` và cửa sổ `Δ`', 'Màu biểu đồ'], answer: 1, explain: 'Lệch định nghĩa thời gian là nguyên nhân số 1 khiến số liệu 2 team không khớp.' },
      { q: 'Khi gửi kết quả POC cho DS, nên kèm chỉ số nào?', options: ['Chỉ Accuracy', 'Lift@Top K% + PR-AUC/ROC-AUC trên tập Out-of-Time (OOT)', 'Số dòng Excel'], answer: 1, explain: 'Đánh giá đúng thực lực xếp hạng ngoài thực tế.' }
    ],
    practicePrompt: 'Ngày 15 (Handover Pack): Hãy đóng vai Tech Lead DS khó tính, soi và phản biện bản Handover Pack mà mình sắp gửi cho bên bạn nhé!'
  },
  {
    id: 'ds-16', day: 16, phase: 'GĐ 4 • Thực thi & Bàn giao DS', emoji: '🏆',
    title: 'Capstone: Diễn tập trình bày Feature Importance',
    subtitle: 'Trình bày 3 phút thuyết phục cả DS lẫn sếp Kinh doanh',
    duration: '25 phút',
    concept: [
      'Cấu trúc bài nói **3 phút** khi trình bày kết quả:',
      '- **30 giây — BLUF**: *“2 model giúp tách rõ tệp sắp đổi điểm và tệp đổi xong dễ churn; Top 10% đạt Lift ~X lần.”*',
      '- **60 giây — Top Drivers (SHAP)**: 3 yếu tố kéo đổi điểm + 3 yếu tố kéo churn sau đổi điểm.',
      '- **60 giây — Rủi ro & Kiểm định**: đã lọc leakage, split OOT, ghi chú correlation ≠ causation.',
      '- **30 giây — Next Step**: bàn giao DS + chạy thử A/B Holdout.'
    ],
    formula: 'BLUF → Top Drivers (SHAP) → Hygiene/Validation → Action & Holdout',
    deliverable: 'Ghi âm 2–3 phút trình bày Capstone trong tab **DS Mentor AI** để nhận feedback sắc nét!',
    pitfall: 'Nói lan man thuật toán quên mất câu hỏi sếp quan tâm nhất: *“So what — quý này tôi nên đổi gì?”*',
    quiz: [
      { q: 'Mở đầu buổi báo cáo 3 phút nên nói gì trước?', options: ['Kể lịch sử tải thư viện Python', 'BLUF: Kết quả chính & tác động kinh doanh dự kiến', 'Đọc từng dòng SQL'], answer: 1, explain: 'Luôn đưa kết luận quan trọng nhất lên 30 giây đầu.' },
      { q: 'Câu rào đón thông minh nhất khi nói về Feature Importance trước DS là gì?', options: ['Chắc chắn 100% biến này gây ra churn', 'Feature importance phản ánh tương quan dự báo — chúng ta sẽ kiểm chứng nhân quả bằng A/B Holdout', 'Mô hình không bao giờ sai'], answer: 1, explain: 'Thể hiện tư duy khoa học chuẩn xác giữa prediction và causality.' }
    ],
    practicePrompt: 'Ngày 16 (Capstone): Mình sẽ bấm micro trình bày 2 phút bộ Feature Importance & kế hoạch phối hợp DS theo cấu trúc BLUF. Bạn chấm điểm khắt khe giúp mình như Head of DS + VP Marketing nha!'
  }
];
