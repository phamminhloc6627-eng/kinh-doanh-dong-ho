const News = require('../models/News');

// Dữ liệu mẫu bài viết ban đầu nếu database chưa có
const initialNewsData = [
  {
    title: 'Cách Nhận Biết Đồng Hồ Rolex Thật Và Giả Chính Xác Nhất',
    summary: 'Rolex là thương hiệu đồng hồ xa xỉ bị làm giả nhiều nhất trên thế giới. Dưới đây là những dấu hiệu then chốt từ chuyên gia giúp bạn phân biệt chuẩn xác.',
    category: 'Kiến thức đồng hồ',
    author: 'Chuyên gia Hoàng Tuấn',
    readTime: '6 phút đọc',
    thumbnail: 'http://localhost:5000/uploads/news/tin1.jpg',
    views: 1250,
    content: `Rolex luôn là biểu tượng của đẳng cấp và sự sang trọng. Tuy nhiên, sự phổ biến này cũng khiến Rolex trở thành một trong những mục tiêu bị sao chép nhiều nhất trên thị trường đồng hồ thế giới. Để tránh mua phải hàng nhái tinh vi, bạn cần nắm vững các chi tiết đặc trưng dưới đây.

### 1. Kim giây lướt mượt mà (Smooth Sweep)
Đồng hồ Rolex chính hãng sử dụng bộ máy cơ khí cao cấp, dao động ở tần số 28.800 nhịp/giờ (4Hz). Nhờ đó, kim giây di chuyển cực kỳ mượt mà, gần như không có độ giật khựng từng giây như máy Quartz thông thường. Nếu bạn nghe thấy tiếng tích-tắc rõ ràng phát ra từng giây, gần như chắc chắn đó là hàng giả.

### 2. Kính lúp Cyclops phóng đại chuẩn 2.5x
Tròng kính Cyclops phóng đại ngày ở góc 3 giờ là dấu ấn huyền thoại của Rolex. Trên sản phẩm thật, thấu kính Cyclops phóng to chữ số ngày lên đúng 2.5 lần và có lớp phủ chống lóa mờ đặc biệt. Hàng giả thường chỉ phóng đại khoảng 1.5x và số hiển thị không sắc nét.

### 3. Trọng lượng và chất liệu thép Oystersteel
Rolex sử dụng thép độc quyền Oystersteel (thép 904L), có độ bền, chống ăn mòn và độ bóng vượt trội so với thép 316L thông thường. Khi cầm trên tay, đồng hồ Rolex thật cho cảm giác đầm, chắc nịch và đường nét gọt giũa hoàn hảo không tì vết.

### 4. Chi tiết khắc vương miện vi mô ở góc 6 giờ
Kể từ năm 2002, Rolex đã khắc một logo vương miện siêu nhỏ bằng tia laser ở góc 6 giờ trên mặt kính sapphire. Chi tiết này rất khó thấy bằng mắt thường và chỉ lộ diện rõ khi soi dưới kính lúp chuyên dụng hoặc chiếu ánh sáng nghiêng.`,
  },
  {
    title: 'Đánh Giá Chi Tiết Omega Speedmaster: Huyền Thoại Đồng Hồ Không Gian',
    summary: 'Chiếc đồng hồ đầu tiên đồng hành cùng phi hành gia NASA chinh phục Mặt Trăng trong sứ mệnh Apollo 11 năm 1969. Khám phá sức hút không tì vết của Speedmaster Professional.',
    category: 'Đánh giá & Review',
    author: 'Biên tập viên Minh Đức',
    readTime: '8 phút đọc',
    thumbnail: 'http://localhost:5000/uploads/news/tin2.jpg',
    views: 980,
    content: `Omega Speedmaster Professional Moonwatch là một trong những chiếc đồng hồ bấm giờ (Chronograph) nổi tiếng nhất trong lịch sử nhân loại. Không chỉ là một cỗ máy đếm giờ, nó là chứng nhân cho bước tiến vĩ đại nhất của công nghệ vũ trụ.

### Di sản vũ trụ vĩ đại
Vào ngày 20 tháng 7 năm 1969, khi phi hành gia Buzz Aldrin đặt chân lên bề mặt Mặt Trăng trong sứ mệnh Apollo 11, trên cổ tay ông chính là chiếc Omega Speedmaster Professional. Chiếc đồng hồ đã vượt qua tất cả các bài kiểm tra khắc nghiệt nhất của NASA về nhiệt độ, áp suất và rung chấn cực hạn.

### Thiết kế mặt số Chronograph ba kim phụ kinh điển
Mặt số màu đen mờ chống lóa cùng ba mặt số phụ chỉ giây, 30 phút và 12 giờ tạo nên bố cục cân đối hoàn mỹ. Vành bezel đo tốc độ Tachymetre đặc trưng giúp tính toán vận tốc chuyển động trong nháy mắt.

### Bộ máy Calibre huyền thoại
Trái tim của Moonwatch là cỗ máy lên cót tay Calibre 1861 (và sau này là Co-Axial Master Chronometer 3861). Mỗi lần lên dây cót bằng tay mang lại trải nghiệm tương tác cơ khí thuần khiết mà không cỗ máy tự động nào có thể thay thế được.`,
  },
  {
    title: 'Top 5 Xu Hướng Đồng Hồ Xa Xỉ Định Hình Phong Cách Quý Ông 2026',
    summary: 'Từ xu hướng mặt số xanh lục ngọc bích, thiết kế mặt vuông cổ điển đến vật liệu Ceramic công nghệ cao, đây là những xu hướng thời thượng nhất.',
    category: 'Xu hướng & Sự kiện',
    author: 'Trần Gia Bảo - Fashion Stylist',
    readTime: '5 phút đọc',
    thumbnail: 'http://localhost:5000/uploads/news/tin3.jpg',
    views: 1420,
    content: `Thị trường đồng hồ cao cấp năm 2026 đang chứng kiến sự giao thoa mạnh mẽ giữa tinh hoa thủ công truyền thống và phong cách tối giản đương đại. Cùng điểm qua 5 xu hướng dẫn đầu:

1. **Mặt số xanh lục lục bảo (Emerald Green):** Sắc xanh tự nhiên tiếp tục thống trị các mẫu đồng hồ sang trọng, mang lại cảm giác quyền lực và tinh tế.
2. **Kích thước vừa vặn (38mm - 40mm):** Kỷ nguyên của những chiếc đồng hồ ngoại cỡ hầm hố đang nhường chỗ cho kích thước cổ điển, ôm trọn cổ tay lịch lãm.
3. **Dây đeo tích hợp (Integrated Bracelet):** Phong cách thể thao sang trọng (Luxury Sports Watch) với dây thép hoặc titan liền mạch tiếp tục là lựa chọn số một của giới mộ điệu.
4. **Vật liệu siêu nhẹ Titanium & Ceramic:** Vừa chống trầy xước tuyệt đối, vừa mang lại sự êm ái tối đa trong mọi hoạt động hàng ngày.
5. **Đồng hồ mang hơi thở Vintage Retro:** Những đường nét hoài niệm thập niên 70-80 đang được các thương hiệu lớn tái hiện đầy mê hoặc.`,
  },
  {
    title: 'Hướng Dẫn Bảo Dưỡng Và Bảo Quản Đồng Hồ Cơ Automatic Đúng Cách Tại Nhà',
    summary: 'Đồng hồ cơ học là kiệt tác chuyển động phức tạp. Nắm vững các nguyên tắc lên cót, tránh từ trường và lau dầu đúng hạn sẽ giúp cỗ máy của bạn bền bỉ hàng thế kỷ.',
    category: 'Cẩm nang sử dụng',
    author: 'Kỹ thuật viên Trọng Nghĩa',
    readTime: '7 phút đọc',
    thumbnail: 'http://localhost:5000/uploads/news/tin4.jpg',
    views: 860,
    content: `Để chiếc đồng hồ cơ Automatic luôn giữ được độ chính xác tuyệt đối và vẻ ngoài sáng bóng như mới, bạn cần ghi nhớ các nguyên tắc vàng sau:

- **Tránh xa các nguồn từ trường mạnh:** Tủ lạnh, loa đài công suất lớn, laptop hay sạc không dây có thể làm nhiễm từ lò xo cân bằng (Hairspring), khiến đồng hồ chạy nhanh bất thường.
- **Không chỉnh ngày vào "vùng tử thần" (20h tối - 4h sáng):** Đây là lúc các bánh răng lịch đang vào khớp chuyển ngày tự động. Việc can thiệp chỉnh tay vào giờ này rất dễ làm gãy bánh răng lịch.
- **Vệ sinh vỏ và dây đeo định kỳ:** Lau nhẹ bằng khăn mềm chuyên dụng sau mỗi ngày đeo để loại bỏ mồ hôi và bụi bẩn.
- **Bảo dưỡng và lau dầu sau mỗi 3 - 5 năm:** Dầu bôi trơn trong bộ máy sẽ khô dần theo thời gian. Việc kiểm tra định kỳ giúp ngăn ngừa ma sát làm mòn chi tiết máy quý giá.`,
  },
  {
    title: 'Khám Phá Bộ Sưu Tập Patek Philippe: Tuyệt Tác Trên Cổ Tay Giới Thượng Lưu',
    summary: '"Bạn chưa bao giờ thực sự sở hữu một chiếc Patek Philippe, bạn chỉ đơn thuần trông giữ nó cho thế hệ mai sau". Tìm hiểu triết lý chế tác bậc thầy.',
    category: 'Bộ sưu tập',
    author: 'Ban Biên Tập WatchStore',
    readTime: '6 phút đọc',
    thumbnail: 'http://localhost:5000/uploads/news/tin5.jpg',
    views: 1690,
    content: `Patek Philippe là ngọn hải đăng của ngành chế tác đồng hồ Thụy Sĩ. Mỗi tác phẩm xuất xưởng đều được hoàn thiện thủ công đến từng chi tiết vi mô, xứng đáng là gia bảo truyền đời.

### Lịch sử hơn 180 năm chế tác độc lập
Kể từ năm 1839 tại Geneva, Patek Philippe luôn kiên định với sự độc lập sáng tạo hoàn toàn, tự sản xuất tất cả các linh kiện và bộ máy in-house đạt tiêu chuẩn khắt khe nhất thế giới - Con dấu Patek Philippe Seal.

### Bộ sưu tập Nautilus & Aquanaut
Dưới bàn tay thiết kế của huyền thoại Gérald Genta, Nautilus ra đời năm 1976 đã định nghĩa lại khái niệm đồng hồ thể thao xa xỉ với hình dáng cửa sổ tàu biển và mặt số chạm khắc sọc ngang kinh điển.

Sở hữu một chiếc Patek Philippe không chỉ là sở hữu một công cụ xem giờ, mà là sở hữu cả một di sản văn hóa và nghệ thuật cơ khí trường tồn cùng thời gian.`,
  },
];

// @desc    Lấy danh sách tin tức (có lọc category & tìm kiếm)
// @route   GET /api/news
// @access  Public
const getNews = async (req, res) => {
  try {
    // Tự động seed nếu database trống
    const count = await News.countDocuments();
    if (count === 0) {
      await News.insertMany(initialNewsData);
    }

    const { category, search, limit } = req.query;
    const filter = { isPublished: true };

    if (category && category !== 'all' && category !== 'Tất cả') {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { summary: { $regex: search, $options: 'i' } },
      ];
    }

    let query = News.find(filter).sort({ createdAt: -1 });
    if (limit) {
      query = query.limit(Number(limit));
    }

    const newsList = await query;
    res.json(newsList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Lấy chi tiết một bài viết & tăng lượt xem
// @route   GET /api/news/:id
// @access  Public
const getNewsById = async (req, res) => {
  try {
    const article = await News.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );

    if (!article) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết' });
    }

    // Lấy 3 bài viết liên quan cùng chuyên mục
    const related = await News.find({
      _id: { $ne: article._id },
      category: article.category,
      isPublished: true,
    })
      .limit(3)
      .sort({ createdAt: -1 });

    res.json({ article, related });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Tạo bài viết tin tức mới
// @route   POST /api/news
// @access  Private (Staff hoặc Admin)
const createNews = async (req, res) => {
  try {
    const { title, summary, content, thumbnail, category, author, readTime } = req.body;

    if (!title || !summary || !content || !thumbnail) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ tiêu đề, tóm tắt, nội dung và ảnh bìa' });
    }

    const newArticle = await News.create({
      title,
      summary,
      content,
      thumbnail,
      category: category || 'Kiến thức đồng hồ',
      author: author || req.user?.name || 'Ban Biên Tập WatchStore',
      readTime: readTime || '5 phút đọc',
    });

    res.status(201).json(newArticle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cập nhật bài viết
// @route   PUT /api/news/:id
// @access  Private (Staff hoặc Admin)
const updateNews = async (req, res) => {
  try {
    const article = await News.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết' });
    }

    const { title, summary, content, thumbnail, category, author, readTime, isPublished } = req.body;

    article.title = title || article.title;
    article.summary = summary || article.summary;
    article.content = content || article.content;
    article.thumbnail = thumbnail || article.thumbnail;
    article.category = category || article.category;
    article.author = author || article.author;
    article.readTime = readTime || article.readTime;
    if (typeof isPublished === 'boolean') {
      article.isPublished = isPublished;
    }

    const updated = await article.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Xóa bài viết (Chỉ Admin mới có quyền)
// @route   DELETE /api/news/:id
// @access  Private (Admin Only)
const deleteNews = async (req, res) => {
  try {
    const article = await News.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết' });
    }

    await News.deleteOne({ _id: article._id });
    res.json({ message: 'Đã xóa bài viết thành công' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews,
};
