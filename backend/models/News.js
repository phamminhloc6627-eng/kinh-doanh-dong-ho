const mongoose = require('mongoose');

const newsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    thumbnail: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      default: 'Kiến thức đồng hồ',
      enum: [
        'Kiến thức đồng hồ',
        'Đánh giá & Review',
        'Xu hướng & Sự kiện',
        'Cẩm nang sử dụng',
        'Bộ sưu tập',
      ],
    },
    author: {
      type: String,
      default: 'Ban Biên Tập WatchStore',
    },
    readTime: {
      type: String,
      default: '5 phút đọc',
    },
    views: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const News = mongoose.model('News', newsSchema);
module.exports = News;
