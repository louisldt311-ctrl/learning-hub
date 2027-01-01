/* B-612 HSK 1 Online Classroom Curriculum (Original dialogues & exercises based on official HSK 1 syllabus) */
window.HSK1_LESSONS = [
  {
    id: 'hsk1-01',
    num: 1,
    emoji: '👋',
    title: 'Chào hỏi & Làm quen',
    subtitle: '你好！— Cách chào, cảm ơn, xin lỗi cơ bản',
    duration: '10 phút',
    vocab: [
      { hanzi: '你好', pinyin: 'nǐ hǎo', vi: 'Xin chào', tip: 'Hai thanh 3 đi liền → đọc thành “ní hǎo” (thanh 2 + thanh 3).' },
      { hanzi: '您好', pinyin: 'nín hǎo', vi: 'Xin chào (lịch sự)', tip: '您 (nín) có bộ 心 (tim) bên dưới — đặt người nghe lên trên tim.' },
      { hanzi: '谢谢', pinyin: 'xièxie', vi: 'Cảm ơn', tip: 'Chữ 谢 thứ hai đọc thanh nhẹ, không nhấn mạnh.' },
      { hanzi: '不客气', pinyin: 'bú kèqi', vi: 'Đừng khách sáo / Không có gì', tip: '不 đứng trước thanh 4 đổi thành thanh 2 (bú).' },
      { hanzi: '对不起', pinyin: 'duìbuqǐ', vi: 'Xin lỗi', tip: 'Cụm lịch sự khi lỡ làm phiền ai đó.' },
      { hanzi: '没关系', pinyin: 'méi guānxi', vi: 'Không sao đâu', tip: 'Câu đáp chuẩn cho 对不起.' },
      { hanzi: '再见', pinyin: 'zàijiàn', vi: 'Tạm biệt', tip: '再 (lại) + 见 (gặp) = hẹn gặp lại!' }
    ],
    grammar: [
      {
        pattern: 'Biến điệu thanh 3: 3 + 3 → 2 + 3',
        explain: 'Khi hai chữ thanh 3 đứng cạnh nhau, chữ thứ nhất tự động đọc lên thành thanh 2 cho dễ phát âm.',
        examples: [
          { hanzi: '你好', pinyin: 'nǐ hǎo → ní hǎo', vi: 'Xin chào' },
          { hanzi: '很好', pinyin: 'hěn hǎo → hén hǎo', vi: 'Rất tốt' }
        ]
      },
      {
        pattern: 'Biến điệu 不 (bù): trước thanh 4 → bú',
        explain: 'Chữ 不 bình thường đọc bù, nhưng đứng trước chữ thanh 4 sẽ đổi thành bú.',
        examples: [
          { hanzi: '不客气', pinyin: 'bú kèqi', vi: 'Đừng khách sáo' },
          { hanzi: '不是', pinyin: 'bú shì', vi: 'Không phải' }
        ]
      }
    ],
    dialogue: [
      { speaker: 'Lan', hanzi: '你好！', pinyin: 'Nǐ hǎo!', vi: 'Xin chào!' },
      { speaker: 'Minh', hanzi: '你好！谢谢你的茶。', pinyin: 'Nǐ hǎo! Xièxie nǐ de chá.', vi: 'Xin chào! Cảm ơn trà của bạn nhé.' },
      { speaker: 'Lan', hanzi: '不客气！对不起，我来晚了。', pinyin: 'Bú kèqi! Duìbuqǐ, wǒ lái wǎn le.', vi: 'Đừng khách sáo! Xin lỗi, mình tới trễ.' },
      { speaker: 'Minh', hanzi: '没关系。再见！', pinyin: 'Méi guānxi. Zàijiàn!', vi: 'Không sao đâu. Tạm biệt!' }
    ],
    quiz: [
      { q: 'Khi nghe ai nói “对不起 (duìbuqǐ)”, bạn đáp thế nào?', options: ['不客气 (bú kèqi)', '没关系 (méi guānxi)', '再见 (zàijiàn)'], answer: 1, explain: '对不起 = Xin lỗi → đáp lại 没关系 (Không sao đâu).' },
      { q: 'Trong câu “你好”, hai thanh 3 đi liền sẽ đọc thành gì?', options: ['ní hǎo (2 + 3)', 'nǐ hào (3 + 4)', 'nì hǎo (4 + 3)'], answer: 0, explain: 'Quy tắc biến điệu: thanh 3 + thanh 3 đọc thành thanh 2 + thanh 3.' },
      { q: 'Từ nào dùng để chào người lớn tuổi hoặc sếp?', options: ['你好', '您好', '谢谢'], answer: 1, explain: '您好 (nín hǎo) là dạng kính ngữ lịch sự của 你好.' }
    ],
    practicePrompt: 'Mình vừa học xong Bài 1 HSK 1 (你好, 您好, 谢谢, 不客气, 对不起, 没关系, 再见). Hãy đóng vai người bạn Trung Quốc để trò chuyện thực hành Bài 1 và sửa thanh điệu giúp mình nhé!'
  },
  {
    id: 'hsk1-02',
    num: 2,
    emoji: '🪪',
    title: 'Giới thiệu bản thân',
    subtitle: '我叫… — Tên, quốc tịch & nghề nghiệp',
    duration: '12 phút',
    vocab: [
      { hanzi: '我', pinyin: 'wǒ', vi: 'Tôi / Mình', tip: 'Thanh 3 trầm xuống rồi nâng nhẹ.' },
      { hanzi: '叫', pinyin: 'jiào', vi: 'Tên là / Gọi là', tip: 'Có bộ 口 (miệng) ở bên trái.' },
      { hanzi: '名字', pinyin: 'míngzi', vi: 'Tên', tip: '什么名字？= Tên là gì?' },
      { hanzi: '是', pinyin: 'shì', vi: 'Là', tip: 'Âm cong lưỡi “sh”, đọc dứt khoát.' },
      { hanzi: '老师', pinyin: 'lǎoshī', vi: 'Giáo viên', tip: 'Dùng gọi thầy/cô hoặc gia sư.' },
      { hanzi: '学生', pinyin: 'xuésheng', vi: 'Học sinh / Sinh viên', tip: 'Chữ 生 đọc nhẹ thanh.' },
      { hanzi: '越南', pinyin: 'Yuènán', vi: 'Việt Nam', tip: '越南人 = người Việt Nam.' },
      { hanzi: '中国', pinyin: 'Zhōngguó', vi: 'Trung Quốc', tip: '中国人 = người Trung Quốc.' }
    ],
    grammar: [
      {
        pattern: 'S + 叫 + Tên / S + 是 + Danh từ',
        explain: 'Dùng 叫 khi nói tên; dùng 是 khi nói quốc tịch, nghề nghiệp hoặc vai trò.',
        examples: [
          { hanzi: '我叫小琳。', pinyin: 'Wǒ jiào Xiǎo Lín.', vi: 'Mình tên là Tiểu Lâm.' },
          { hanzi: '我是越南人。', pinyin: 'Wǒ shì Yuènán rén.', vi: 'Mình là người Việt Nam.' }
        ]
      },
      {
        pattern: 'Câu hỏi có “…吗 (ma)?”',
        explain: 'Chỉ cần thêm 吗 vào cuối câu khẳng định là thành câu hỏi Có/Không.',
        examples: [
          { hanzi: '你是老师吗？', pinyin: 'Nǐ shì lǎoshī ma?', vi: 'Bạn là giáo viên phải không?' },
          { hanzi: '我不是老师，我是学生。', pinyin: 'Wǒ bú shì lǎoshī, wǒ shì xuésheng.', vi: 'Mình không phải giáo viên, mình là sinh viên.' }
        ]
      }
    ],
    dialogue: [
      { speaker: 'A', hanzi: '你好！你叫什么名字？', pinyin: 'Nǐ hǎo! Nǐ jiào shénme míngzi?', vi: 'Chào bạn! Bạn tên là gì?' },
      { speaker: 'B', hanzi: '我叫安。你是中国人吗？', pinyin: 'Wǒ jiào Ān. Nǐ shì Zhōngguó rén ma?', vi: 'Mình tên An. Bạn là người Trung Quốc à?' },
      { speaker: 'A', hanzi: '不是，我是越南人。', pinyin: 'Bú shì, wǒ shì Yuènán rén.', vi: 'Không phải, mình là người Việt Nam.' },
      { speaker: 'B', hanzi: '很高兴认识你！', pinyin: 'Hěn gāoxìng rènshi nǐ!', vi: 'Rất vui được làm quen với bạn!' }
    ],
    quiz: [
      { q: 'Hỏi “Bạn tên là gì?” đúng chuẩn là:', options: ['你是名字吗？', '你叫什么名字？', '你什么叫？'], answer: 1, explain: 'Mẫu câu chuẩn: 你叫什么名字？' },
      { q: 'Câu “Tôi không phải học sinh” là:', options: ['我不是学生。', '我不叫学生。', '我没学生。'], answer: 0, explain: 'Phủ định của 是 là 不是 (bú shì).' },
      { q: '“越南人” nghĩa là gì?', options: ['Người Trung Quốc', 'Người Việt Nam', 'Giáo viên'], answer: 1, explain: '越南 (Yuènán) = Việt Nam, 人 (rén) = người.' }
    ],
    practicePrompt: 'Mình vừa học xong Bài 2 HSK 1 (giới thiệu tên, quốc tịch, nghề nghiệp với 叫, 是, 不是, 吗). Hãy hỏi mình 3 câu để mình tự giới thiệu bằng tiếng Trung nhé!'
  },
  {
    id: 'hsk1-03',
    num: 3,
    emoji: '🏠',
    title: 'Gia đình & Tuổi tác',
    subtitle: '你家有几口人？— Thành viên gia đình & lượng từ',
    duration: '12 phút',
    vocab: [
      { hanzi: '家', pinyin: 'jiā', vi: 'Nhà / Gia đình', tip: 'Mái nhà (宀) che chở cho cuộc sống ấm no.' },
      { hanzi: '爸爸', pinyin: 'bàba', vi: 'Bố / Ba', tip: 'Chữ sau đọc thanh nhẹ.' },
      { hanzi: '妈妈', pinyin: 'māma', vi: 'Mẹ', tip: 'Bộ 女 (nữ) bên trái + 马 (mã) gợi âm.' },
      { hanzi: '有', pinyin: 'yǒu', vi: 'Có', tip: 'Phủ định luôn dùng 没有 (méiyǒu), KHÔNG dùng 不有!' },
      { hanzi: '几', pinyin: 'jǐ', vi: 'Mấy (số ít <10)', tip: 'Thường đi với lượng từ: 几口人, 几岁.' },
      { hanzi: '个', pinyin: 'gè / ge', vi: 'Cái / Người (lượng từ chung)', tip: 'Lượng từ phổ biến nhất tiếng Trung.' },
      { hanzi: '岁', pinyin: 'suì', vi: 'Tuổi', tip: '我二十五岁 = Tôi 25 tuổi.' }
    ],
    grammar: [
      {
        pattern: 'Số từ + Lượng từ + Danh từ',
        explain: 'Tiếng Trung bắt buộc có lượng từ giữa số và danh từ (VD: 口 cho thành viên gia đình, 个 cho người/đồ chung).',
        examples: [
          { hanzi: '我家有四口人。', pinyin: 'Wǒ jiā yǒu sì kǒu rén.', vi: 'Nhà mình có 4 người.' },
          { hanzi: '一个学生', pinyin: 'yí ge xuésheng', vi: 'Một học sinh' }
        ]
      },
      {
        pattern: 'Phủ định của 有 là 没有',
        explain: 'Không bao giờ nói 不有 — luôn dùng 没(有).',
        examples: [
          { hanzi: '我没有哥哥。', pinyin: 'Wǒ méiyǒu gēge.', vi: 'Mình không có anh trai.' }
        ]
      }
    ],
    dialogue: [
      { speaker: 'A', hanzi: '你家有几口人？', pinyin: 'Nǐ jiā yǒu jǐ kǒu rén?', vi: 'Nhà bạn có mấy người?' },
      { speaker: 'B', hanzi: '我家有三口人：爸爸、妈妈和我。', pinyin: 'Wǒ jiā yǒu sān kǒu rén: bàba, māma hé wǒ.', vi: 'Nhà mình có 3 người: bố, mẹ và mình.' },
      { speaker: 'A', hanzi: '你今年多大？', pinyin: 'Nǐ jīnnián duō dà?', vi: 'Năm nay bạn bao nhiêu tuổi?' },
      { speaker: 'B', hanzi: '我二十七岁。', pinyin: 'Wǒ èrshíqī suì.', vi: 'Mình 27 tuổi.' }
    ],
    quiz: [
      { q: 'Phủ định đúng của “我有 (tôi có)” là:', options: ['我不有', '我没有', '我没是'], answer: 1, explain: 'Động từ 有 luôn phủ định bằng 没有.' },
      { q: 'Hỏi tuổi người lớn lịch sự dùng mẫu nào?', options: ['你几岁？', '你多大？', '你什么岁？'], answer: 1, explain: '几岁 dùng hỏi trẻ nhỏ (<10 tuổi); 多大 dùng hỏi người lớn.' },
      { q: 'Lượng từ nào thường dùng để đếm thành viên trong nhà?', options: ['口 (kǒu)', '块 (kuài)', '杯 (bēi)'], answer: 0, explain: 'Nhà có mấy người nói 几口人.' }
    ],
    practicePrompt: 'Mình vừa học Bài 3 HSK 1 (gia đình, 有/没有, 口, 岁, 多大). Hãy trò chuyện hỏi về gia đình và tuổi của mình rồi chỉnh câu giúp mình nhé!'
  },
  {
    id: 'hsk1-04',
    num: 4,
    emoji: '💴',
    title: 'Số đếm & Hỏi giá',
    subtitle: '多少钱？— Đếm số 1–100 & mua bán cơ bản',
    duration: '12 phút',
    vocab: [
      { hanzi: '一 二 三 四 五', pinyin: 'yī èr sān sì wǔ', vi: '1, 2, 3, 4, 5', tip: '5 số đầu dễ nhớ — tập đọc liền mạch không vấp.' },
      { hanzi: '六 七 八 九 十', pinyin: 'liù qī bā jiǔ shí', vi: '6, 7, 8, 9, 10', tip: 'Số ghép: 25 = 二十五, 68 = 六十八.' },
      { hanzi: '多少', pinyin: 'duōshao', vi: 'Bao nhiêu', tip: 'Thường dùng hỏi giá hoặc số lớn.' },
      { hanzi: '钱', pinyin: 'qián', vi: 'Tiền', tip: '多少钱？= Bao nhiêu tiền?' },
      { hanzi: '块', pinyin: 'kuài', vi: 'Tệ / Đồng (khẩu ngữ)', tip: 'Nói chuyện đời thường dùng 块 thay cho 元.' },
      { hanzi: '买', pinyin: 'mǎi', vi: 'Mua', tip: 'Thanh 3 (mǎi). Đừng nhầm với 卖 (mài = bán)!' },
      { hanzi: '太贵了', pinyin: 'tài guì le', vi: 'Đắt quá rồi!', tip: 'Câu thần chú khi trả giá đi chợ Trung Quốc.' }
    ],
    grammar: [
      {
        pattern: 'Hỏi giá: Danh từ + 多少钱？',
        explain: 'Đặt trực tiếp 多少钱 sau món đồ cần hỏi.',
        examples: [
          { hanzi: '这个苹果多少钱？', pinyin: 'Zhège píngguǒ duōshao qián?', vi: 'Quả táo này bao nhiêu tiền?' },
          { hanzi: '十块钱。', pinyin: 'Shí kuài qián.', vi: '10 tệ.' }
        ]
      },
      {
        pattern: '太 + Tính từ + 了',
        explain: 'Cấu trúc cảm thán “Quá ... rồi!”.',
        examples: [
          { hanzi: '太贵了！', pinyin: 'Tài guì le!', vi: 'Đắt quá rồi!' },
          { hanzi: '太好了！', pinyin: 'Tài hǎo le!', vi: 'Tốt quá rồi!' }
        ]
      }
    ],
    dialogue: [
      { speaker: 'Khách', hanzi: '你好，我想买咖啡。', pinyin: 'Nǐ hǎo, wǒ xiǎng mǎi kāfēi.', vi: 'Chào bạn, mình muốn mua cà phê.' },
      { speaker: 'Chủ quán', hanzi: '一杯十五块钱。', pinyin: 'Yì bēi shíwǔ kuài qián.', vi: 'Một ly 15 tệ ạ.' },
      { speaker: 'Khách', hanzi: '太贵了！有没有便宜的？', pinyin: 'Tài guì le! Yǒu méiyǒu piányi de?', vi: 'Đắt quá! Có loại rẻ hơn không?' },
      { speaker: 'Chủ quán', hanzi: '这个十块钱。', pinyin: 'Zhège shí kuài qián.', vi: 'Loại này 10 tệ.' }
    ],
    quiz: [
      { q: 'Số 38 đọc tiếng Trung là gì?', options: ['三八', '三十八', '八十三'], answer: 1, explain: '30 (三十) + 8 (八) = 三十八 (sānshíbā).' },
      { q: '“卖 (mài)” khác “买 (mǎi)” thế nào?', options: ['买 = mua, 卖 = bán', '买 = bán, 卖 = mua', 'Giống nhau'], answer: 0, explain: '买 (mǎi) thanh 3 là mua; 卖 (mài) thanh 4 có thêm 十 bên trên là bán.' },
      { q: 'Câu nào nghĩa là “Đắt quá rồi!”?', options: ['太好了', '太贵了', '多少钱'], answer: 1, explain: '贵 (guì) = đắt.' }
    ],
    practicePrompt: 'Mình vừa học Bài 4 HSK 1 (số đếm, 多少钱, 块, 买, 太贵了). Hãy đóng vai chủ cửa hàng bán đồ để mình tập mặc cả & đọc giá tiền nhé!'
  },
  {
    id: 'hsk1-05',
    num: 5,
    emoji: '⏰',
    title: 'Thời gian & Lịch hẹn',
    subtitle: '现在几点？— Giờ, phút, hôm nay & ngày mai',
    duration: '12 phút',
    vocab: [
      { hanzi: '现在', pinyin: 'xiànzài', vi: 'Bây giờ', tip: 'Đứng đầu câu hoặc sau chủ ngữ.' },
      { hanzi: '点', pinyin: 'diǎn', vi: 'Giờ', tip: '八点 = 8 giờ.' },
      { hanzi: '分', pinyin: 'fēn', vi: 'Phút', tip: '八点十五分 = 8 giờ 15.' },
      { hanzi: '今天', pinyin: 'jīntiān', vi: 'Hôm nay', tip: '天 (tiān) = ngày / trời.' },
      { hanzi: '明天', pinyin: 'míngtiān', vi: 'Ngày mai', tip: '明 = sáng (nhật + nguyệt).' },
      { hanzi: '昨天', pinyin: 'zuótiān', vi: 'Hôm qua', tip: 'Bộ 日 (mặt trời) bên trái.' },
      { hanzi: '星期', pinyin: 'xīngqī', vi: 'Thứ / Tuần', tip: '星期一 = Thứ Hai … 星期天 = Chủ Nhật.' }
    ],
    grammar: [
      {
        pattern: 'Trật tự thời gian: Lớn → Nhỏ',
        explain: 'Tiếng Trung luôn xếp thời gian từ lớn đến nhỏ: Năm → Tháng → Ngày → Giờ → Phút.',
        examples: [
          { hanzi: '今天晚上八点', pinyin: 'jīntiān wǎnshang bā diǎn', vi: '8 giờ tối hôm nay' }
        ]
      },
      {
        pattern: 'Hỏi giờ: 现在几点？',
        explain: 'Dùng 几 để hỏi giờ (1–12), 半 (bàn) = rưỡi.',
        examples: [
          { hanzi: '现在七点半。', pinyin: 'Xiànzài qī diǎn bàn.', vi: 'Bây giờ là 7 giờ rưỡi.' }
        ]
      }
    ],
    dialogue: [
      { speaker: 'A', hanzi: '请问，现在几点？', pinyin: 'Qǐngwèn, xiànzài jǐ diǎn?', vi: 'Xin hỏi, bây giờ mấy giờ rồi?' },
      { speaker: 'B', hanzi: '现在九点十分。', pinyin: 'Xiànzài jiǔ diǎn shí fēn.', vi: 'Bây giờ là 9 giờ 10.' },
      { speaker: 'A', hanzi: '明天星期几？', pinyin: 'Míngtiān xīngqī jǐ?', vi: 'Ngày mai thứ mấy?' },
      { speaker: 'B', hanzi: '明天星期五，我们晚上见！', pinyin: 'Míngtiān xīngqīwǔ, wǒmen wǎnshang jiàn!', vi: 'Mai thứ Sáu, tối gặp nhau nhé!' }
    ],
    quiz: [
      { q: '“8 giờ rưỡi” nói là:', options: ['八点半', '八半点', '半八点'], answer: 0, explain: 'Giờ + 点 + 半.' },
      { q: '“Thứ Tư” là:', options: ['星期四', '星期三', '星期二'], answer: 1, explain: '星期一 là thứ Hai nên 星期三 là thứ Tư!' },
      { q: 'Thứ tự thời gian đúng trong tiếng Trung:', options: ['8 giờ tối hôm nay', 'Hôm nay tối 8 giờ', 'Tối 8 giờ hôm nay'], answer: 1, explain: 'Luôn từ lớn đến nhỏ: 今天 → 晚上 → 八点.' }
    ],
    practicePrompt: 'Mình vừa học Bài 5 HSK 1 (giờ phút, hôm nay/mai/qua, thứ trong tuần). Hãy rủ mình hẹn lịch cà phê tuần này để mình trả lời bằng tiếng Trung nhé!'
  },
  {
    id: 'hsk1-06',
    num: 6,
    emoji: '🍜',
    title: 'Ăn uống & Gọi món',
    subtitle: '你想吃什么？— Món ăn, đồ uống & mong muốn',
    duration: '12 phút',
    vocab: [
      { hanzi: '吃', pinyin: 'chī', vi: 'Ăn', tip: 'Âm cong lưỡi “ch”, có bộ 口.' },
      { hanzi: '喝', pinyin: 'hē', vi: 'Uống', tip: 'Cũng có bộ 口 (miệng).' },
      { hanzi: '想', pinyin: 'xiǎng', vi: 'Muốn / Nghĩ', tip: 'Dùng lịch sự khi gọi món: 我想喝茶.' },
      { hanzi: '米饭', pinyin: 'mǐfàn', vi: 'Cơm', tip: '米 (gạo) + 饭 (cơm/bữa ăn).' },
      { hanzi: '茶', pinyin: 'chá', vi: 'Trà', tip: 'Cũng chính là từ gốc của “trà” tiếng Việt.' },
      { hanzi: '水', pinyin: 'shuǐ', vi: 'Nước', tip: '一杯水 = một cốc nước.' },
      { hanzi: '好吃', pinyin: 'hǎochī', vi: 'Ngon (đồ ăn)', tip: 'Ngon (đồ uống) dùng 好喝 (hǎohē)!' }
    ],
    grammar: [
      {
        pattern: 'S + 想 + Động từ + Tân ngữ',
        explain: 'Biểu thị mong muốn nhẹ nhàng, lịch sự.',
        examples: [
          { hanzi: '我想吃米饭。', pinyin: 'Wǒ xiǎng chī mǐfàn.', vi: 'Mình muốn ăn cơm.' },
          { hanzi: '你想喝茶吗？', pinyin: 'Nǐ xiǎng hē chá ma?', vi: 'Bạn muốn uống trà không?' }
        ]
      }
    ],
    dialogue: [
      { speaker: 'Phục vụ', hanzi: '你好，你想吃什么？', pinyin: 'Nǐ hǎo, nǐ xiǎng chī shénme?', vi: 'Chào bạn, bạn muốn ăn gì?' },
      { speaker: 'Khách', hanzi: '我想吃米饭和中国菜。', pinyin: 'Wǒ xiǎng chī mǐfàn hé Zhōngguó cài.', vi: 'Mình muốn ăn cơm và món Trung.' },
      { speaker: 'Phục vụ', hanzi: '你想喝什么？茶还是水？', pinyin: 'Nǐ xiǎng hē shénme? Chá háishi shuǐ?', vi: 'Bạn muốn uống gì? Trà hay nước?' },
      { speaker: 'Khách', hanzi: '一杯茶，谢谢！', pinyin: 'Yì bēi chá, xièxie!', vi: 'Một ly trà, cảm ơn!' }
    ],
    quiz: [
      { q: 'Khen ly trà sữa “ngon quá!” dùng từ nào?', options: ['很好吃', '很好喝', '很喝'], answer: 1, explain: 'Đồ uống khen 好喝 (hǎohē); đồ ăn khen 好吃 (hǎochī).' },
      { q: 'Từ nào nghĩa là “muốn” lịch sự khi gọi món?', options: ['想 (xiǎng)', '有 (yǒu)', '叫 (jiào)'], answer: 0, explain: '我想喝茶 = Tôi muốn uống trà.' },
      { q: '“一杯水” nghĩa là gì?', options: ['Một bát cơm', 'Một ly nước', 'Một ấm trà'], answer: 1, explain: '杯 (bēi) = ly/cốc, 水 (shuǐ) = nước.' }
    ],
    practicePrompt: 'Mình vừa học Bài 6 HSK 1 (吃, 喝, 想, 米饭, 茶, 水, 好吃/好喝). Hãy đóng vai nhân viên quán ăn để mình thực hành gọi món nhé!'
  },
  {
    id: 'hsk1-07',
    num: 7,
    emoji: '🗺️',
    title: 'Địa điểm & Hỏi đường',
    subtitle: '你在哪儿？— Ở đâu, đi đâu & phương tiện',
    duration: '12 phút',
    vocab: [
      { hanzi: '在', pinyin: 'zài', vi: 'Ở / Đang', tip: 'S + 在 + Địa điểm.' },
      { hanzi: '哪儿', pinyin: 'nǎr', vi: 'Ở đâu', tip: 'Hoặc dùng 哪里 (nǎlǐ) đều đúng.' },
      { hanzi: '去', pinyin: 'qù', vi: 'Đi', tip: '去学校 = đi đến trường.' },
      { hanzi: '学校', pinyin: 'xuéxiào', vi: 'Trường học', tip: '学 (học) + 校 (trường).' },
      { hanzi: '医院', pinyin: 'yīyuàn', vi: 'Bệnh viện', tip: '医 (y tế) + 院 (viện).' },
      { hanzi: '商店', pinyin: 'shāngdiàn', vi: 'Cửa hàng', tip: '店 (tiệm/quán).' },
      { hanzi: '出租车', pinyin: 'chūzūchē', vi: 'Taxi', tip: '坐出租车 = đi bằng taxi.' }
    ],
    grammar: [
      {
        pattern: 'S + 在 + Địa điểm + Động từ',
        explain: 'Trong tiếng Trung, địa điểm luôn đứng TRƯỚC hành động!',
        examples: [
          { hanzi: '我在家看书。', pinyin: 'Wǒ zài jiā kàn shū.', vi: 'Mình đọc sách ở nhà (KHÔNG nói 看书在家).' }
        ]
      }
    ],
    dialogue: [
      { speaker: 'A', hanzi: '你现在在哪儿？', pinyin: 'Nǐ xiànzài zài nǎr?', vi: 'Bây giờ bạn đang ở đâu?' },
      { speaker: 'B', hanzi: '我在商店。你呢？', pinyin: 'Wǒ zài shāngdiàn. Nǐ ne?', vi: 'Mình ở cửa hàng. Còn bạn?' },
      { speaker: 'A', hanzi: '我想去医院看朋友。', pinyin: 'Wǒ xiǎng qù yīyuàn kàn péngyou.', vi: 'Mình muốn đi bệnh viện thăm bạn.' },
      { speaker: 'B', hanzi: '你坐出租车去吧！', pinyin: 'Nǐ zuò chūzūchē qù ba!', vi: 'Bạn đi taxi qua đó nhé!' }
    ],
    quiz: [
      { q: 'Câu “Tôi học ở trường” xếp đúng trật tự là:', options: ['我学习在学校。', '我在学校学习。', '在学校我学习是。'], answer: 1, explain: 'Trật tự chuẩn: Chủ ngữ + 在 Địa điểm + Động từ.' },
      { q: '“出租车” nghĩa là gì?', options: ['Máy bay', 'Taxi', 'Cửa hàng'], answer: 1, explain: '坐出租车 = ngồi/đi taxi.' },
      { q: '“你在哪儿？” nghĩa là:', options: ['Bạn đi đâu?', 'Bạn ở đâu?', 'Bạn tên gì?'], answer: 1, explain: '在 = ở, 哪儿 = đâu.' }
    ],
    practicePrompt: 'Mình vừa học Bài 7 HSK 1 (在, 哪儿, 去, 学校, 医院, 商店, 出租车). Hãy hỏi mình đang ở đâu và định đi đâu bằng tiếng Trung nhé!'
  },
  {
    id: 'hsk1-08',
    num: 8,
    emoji: '🛍️',
    title: 'Mua sắm & Đồ vật',
    subtitle: '这个杯子怎么样？— Đồ dùng, kích thước & sở thích',
    duration: '12 phút',
    vocab: [
      { hanzi: '衣服', pinyin: 'yīfu', vi: 'Quần áo', tip: 'Chữ 服 đọc nhẹ thanh.' },
      { hanzi: '书', pinyin: 'shū', vi: 'Sách', tip: '一本书 = một quyển sách.' },
      { hanzi: '电脑', pinyin: 'diànnǎo', vi: 'Máy tính', tip: '电 (điện) + 脑 (não) = bộ não điện!' },
      { hanzi: '杯子', pinyin: 'bēizi', vi: 'Cái cốc / ly', tip: 'Đuôi 子 đọc nhẹ thanh.' },
      { hanzi: '大 / 小', pinyin: 'dà / xiǎo', vi: 'To / Nhỏ', tip: 'Cặp tính từ đối lập hay dùng khi chọn size.' },
      { hanzi: '漂亮', pinyin: 'piàoliang', vi: 'Đẹp / Xinh', tip: 'Dùng khen đồ vật, quần áo hoặc người.' }
    ],
    grammar: [
      {
        pattern: '这个 (này) / 那个 (kia) + Danh từ',
        explain: 'Dùng để chỉ vật khi mua sắm.',
        examples: [
          { hanzi: '这件衣服很漂亮。', pinyin: 'Zhè jiàn yīfu hěn piàoliang.', vi: 'Bộ quần áo này rất đẹp.' },
          { hanzi: '那个电脑很大。', pinyin: 'Nàge diànnǎo hěn dà.', vi: 'Cái máy tính kia rất to.' }
        ]
      }
    ],
    dialogue: [
      { speaker: 'Khách', hanzi: '这件衣服很漂亮！', pinyin: 'Zhè jiàn yīfu hěn piàoliang!', vi: 'Bộ quần áo này đẹp quá!' },
      { speaker: 'Chủ', hanzi: '你喜欢吗？这个有大号的。', pinyin: 'Nǐ xǐhuan ma? Zhège yǒu dà hào de.', vi: 'Bạn thích không? Mẫu này có size lớn.' },
      { speaker: 'Khách', hanzi: '有没有小一点的？', pinyin: 'Yǒu méiyǒu xiǎo yìdiǎn de?', vi: 'Có cái nhỏ hơn chút không?' },
      { speaker: 'Chủ', hanzi: '有，给你！', pinyin: 'Yǒu, gěi nǐ!', vi: 'Có đây, gửi bạn!' }
    ],
    quiz: [
      { q: 'Từ “电脑” ghép từ nghĩa gốc nào?', options: ['Điện thoại', 'Não điện (máy tính)', 'Đèn bàn'], answer: 1, explain: '电 (điện) + 脑 (não) = máy tính.' },
      { q: 'Cặp từ trái nghĩa đúng:', options: ['大 ↔ 小', '大 ↔ 书', '漂亮 ↔ 衣服'], answer: 0, explain: '大 (to) đối lập 小 (nhỏ).' },
      { q: '“这个杯子” nghĩa là:', options: ['Cái ly kia', 'Cái ly này', 'Quyển sách này'], answer: 1, explain: '这个 = cái này.' }
    ],
    practicePrompt: 'Mình vừa học Bài 8 HSK 1 (衣服, 书, 电脑, 杯子, 大/小, 漂亮, 这个/那个). Hãy đóng vai nhân viên shop để mình chọn đồ & hỏi size nhé!'
  },
  {
    id: 'hsk1-09',
    num: 9,
    emoji: '🌤️',
    title: 'Thời tiết & Cảm xúc',
    subtitle: '今天天气怎么样？— Hỏi thời tiết & bày tỏ cảm giác',
    duration: '10 phút',
    vocab: [
      { hanzi: '天气', pinyin: 'tiānqì', vi: 'Thời tiết', tip: '天 (trời) + 气 (khí).' },
      { hanzi: '冷', pinyin: 'lěng', vi: 'Lạnh', tip: 'Bộ 冫 (hai chấm băng) gợi cảm giác lạnh.' },
      { hanzi: '热', pinyin: 'rè', vi: 'Nóng', tip: '4 chấm lửa (灬) ở dưới = nóng!' },
      { hanzi: '下雨', pinyin: 'xiàyǔ', vi: 'Mưa', tip: '下 (rơi xuống) + 雨 (mưa).' },
      { hanzi: '高兴', pinyin: 'gāoxìng', vi: 'Vui', tip: '我很高兴 = Mình rất vui.' },
      { hanzi: '喜欢', pinyin: 'xǐhuan', vi: 'Thích', tip: 'Chữ 欢 đọc nhẹ thanh.' }
    ],
    grammar: [
      {
        pattern: '…怎么样？',
        explain: 'Dùng hỏi cảm nhận, tình trạng (“... thế nào?”).',
        examples: [
          { hanzi: '今天天气怎么样？', pinyin: 'Jīntiān tiānqì zěnmeyàng?', vi: 'Thời tiết hôm nay thế nào?' },
          { hanzi: '太冷了，不太好。', pinyin: 'Tài lěng le, bú tài hǎo.', vi: 'Lạnh quá, không ổn lắm.' }
        ]
      }
    ],
    dialogue: [
      { speaker: 'A', hanzi: '今天天气怎么样？', pinyin: 'Jīntiān tiānqì zěnmeyàng?', vi: 'Thời tiết hôm nay thế nào?' },
      { speaker: 'B', hanzi: '今天有点儿冷，下午会下雨。', pinyin: 'Jīntiān yǒudiǎnr lěng, xiàwǔ huì xiàyǔ.', vi: 'Hôm nay hơi lạnh, chiều có thể mưa.' },
      { speaker: 'A', hanzi: '我不喜欢下雨。', pinyin: 'Wǒ bù xǐhuan xiàyǔ.', vi: 'Mình không thích trời mưa.' },
      { speaker: 'B', hanzi: '那我们在家喝热茶吧！', pinyin: 'Nà wǒmen zài jiā hē rè chá ba!', vi: 'Vậy tụi mình ở nhà uống trà nóng đi!' }
    ],
    quiz: [
      { q: 'Thấy chữ 灬 (4 chấm lửa) ở dưới chữ 热 gợi nhớ nghĩa gì?', options: ['Lạnh', 'Nóng', 'Mưa'], answer: 1, explain: '热 (rè) = nóng.' },
      { q: '“Hôm nay trời mưa” nói là:', options: ['今天下雨了。', '今天天气雨。', '今天热雨。'], answer: 0, explain: '下雨 = trời mưa.' },
      { q: 'Câu hỏi “Thời tiết thế nào?” là:', options: ['天气多少？', '天气怎么样？', '天气什么？'], answer: 1, explain: '怎么样 = thế nào.' }
    ],
    practicePrompt: 'Mình vừa học Bài 9 HSK 1 (天气, 冷, 热, 下雨, 高兴, 喜欢, 怎么样). Hãy tám chuyện về thời tiết chỗ mình và sở thích mùa mưa/nắng nhé!'
  },
  {
    id: 'hsk1-10',
    num: 10,
    emoji: '🎯',
    title: 'Sinh hoạt & Kỹ năng',
    subtitle: '你会说汉语吗？— Động từ hằng ngày & dùng 会',
    duration: '14 phút',
    vocab: [
      { hanzi: '学习', pinyin: 'xuéxí', vi: 'Học tập', tip: '我学习汉语 = Mình học tiếng Trung.' },
      { hanzi: '工作', pinyin: 'gōngzuò', vi: 'Làm việc / Công việc', tip: '你在哪儿工作？= Bạn làm ở đâu?' },
      { hanzi: '会', pinyin: 'huì', vi: 'Biết (do học được)', tip: 'Nói kỹ năng như ngoại ngữ, nấu ăn, lái xe.' },
      { hanzi: '说', pinyin: 'shuō', vi: 'Nói', tip: '说汉语 = nói tiếng Trung.' },
      { hanzi: '看 / 听', pinyin: 'kàn / tīng', vi: 'Xem, đọc / Nghe', tip: '看书 (đọc sách), 听音乐 (nghe nhạc).' },
      { hanzi: '睡觉', pinyin: 'shuìjiào', vi: 'Ngủ', tip: '去睡觉 = đi ngủ.' },
      { hanzi: '做饭', pinyin: 'zuò fàn', vi: 'Nấu cơm', tip: '我会做饭 = Mình biết nấu ăn.' }
    ],
    grammar: [
      {
        pattern: 'S + 会 + Động từ (Kỹ năng học được)',
        explain: 'Dùng 会 khi nói bạn biết làm gì qua rèn luyện (nói ngoại ngữ, nấu ăn, đánh đàn).',
        examples: [
          { hanzi: '我会说一点儿汉语。', pinyin: 'Wǒ huì shuō yìdiǎnr Hànyǔ.', vi: 'Mình biết nói một chút tiếng Trung.' },
          { hanzi: '你不会做饭吗？', pinyin: 'Nǐ bú huì zuò fàn ma?', vi: 'Bạn không biết nấu ăn à?' }
        ]
      }
    ],
    dialogue: [
      { speaker: 'A', hanzi: '你会说汉语吗？', pinyin: 'Nǐ huì shuō Hànyǔ ma?', vi: 'Bạn biết nói tiếng Trung không?' },
      { speaker: 'B', hanzi: '我会说一点儿，我每天学习。', pinyin: 'Wǒ huì shuō yìdiǎnr, wǒ měitiān xuéxí.', vi: 'Mình biết nói một chút, ngày nào mình cũng học.' },
      { speaker: 'A', hanzi: '晚上你做什么？', pinyin: 'Wǎnshang nǐ zuò shénme?', vi: 'Buổi tối bạn làm gì?' },
      { speaker: 'B', hanzi: '我做饭、看书，十一点睡觉。', pinyin: 'Wǒ zuò fàn, kàn shū, shíyī diǎn shuìjiào.', vi: 'Mình nấu cơm, đọc sách, 11 giờ đi ngủ.' }
    ],
    quiz: [
      { q: 'Nói “Tôi biết nói một chút tiếng Trung” dùng từ nào?', options: ['我会说一点儿汉语。', '我有说一点儿汉语。', '我是说汉语。'], answer: 0, explain: 'Kỹ năng học được dùng 会 (huì).' },
      { q: '“看书” nghĩa là gì?', options: ['Mua sách', 'Đọc sách', 'Viết sách'], answer: 1, explain: 'Trong tiếng Trung, đọc sách nói là 看书 (kàn shū).' },
      { q: '“十一点睡觉” nghĩa là:', options: ['11 giờ đi ngủ', '11 giờ dậy', '11 giờ làm việc'], answer: 0, explain: '睡觉 (shuìjiào) = đi ngủ.' }
    ],
    practicePrompt: 'Chúc mừng mình tới Bài 10 (cuối HSK 1)! Hãy kiểm tra tổng hợp phản xạ nói 10 bài HSK 1 với mình theo dạng hội thoại thực tế nhé!'
  }
];
