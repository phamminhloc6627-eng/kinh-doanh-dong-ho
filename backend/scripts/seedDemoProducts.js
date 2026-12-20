require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const photo = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;
const uploadsDir = path.join(__dirname, '..', 'uploads');
const localImages = new Map(
  fs.readdirSync(uploadsDir)
    .filter(file => /\.(avif|jpe?g|png|webp|gif)$/i.test(file))
    .map(file => [path.parse(file).name.normalize('NFC').toLocaleLowerCase(), file]),
);
const localPhoto = title => {
  const file = localImages.get(title.normalize('NFC').toLocaleLowerCase());
  return file ? `http://localhost:${process.env.PORT || 5000}/uploads/${encodeURIComponent(file)}` : null;
};
const demoProducts = [
  // Existing demo products: keep these so rerunning this script is safe.
  { title: 'Rolex Submariner Date', brand: 'Rolex', price: 250000000, category: 'Nam', stock: 5, images: [photo('photo-1524592094714-0f0654e20314')], description: 'Sản phẩm mẫu Rolex Submariner Date trong cửa hàng demo.' },
  { title: 'Omega Speedmaster', brand: 'Omega', price: 150000000, category: 'Nam', stock: 3, images: [photo('photo-1547996160-81dfa63595aa')], description: 'Sản phẩm mẫu Omega Speedmaster trong cửa hàng demo.' },
  { title: 'Cartier Tank', brand: 'Cartier', price: 90000000, category: 'Nữ', stock: 5, images: [photo('photo-1587836374828-cb4387860987')], description: 'Sản phẩm mẫu Cartier Tank trong cửa hàng demo.' },
  { title: 'Seiko Presage', brand: 'Seiko', price: 12000000, category: 'Nam', stock: 5, images: [photo('photo-1622434641406-a158123450f9')], description: 'Sản phẩm mẫu Seiko Presage trong cửa hàng demo.' },

  // Five additional sample products for each brand.
  { title: 'GMT-Master II', brand: 'Rolex', price: 320000000, category: 'Nam', stock: 4, images: [photo('photo-1524805444758-089113d48a6d')], description: 'Mẫu đồng hồ Rolex GMT-Master II trong bộ sưu tập demo.' },
  { title: 'Datejust 41', brand: 'Rolex', price: 185000000, category: 'Nam', stock: 5, images: [photo('photo-1522312346375-d1a52e2b99b3')], description: 'Mẫu đồng hồ Rolex Datejust 41 trong bộ sưu tập demo.' },
  { title: 'Oyster Perpetual 41', brand: 'Rolex', price: 145000000, category: 'Nam', stock: 5, images: [photo('photo-1523170335258-f5ed11844a49')], description: 'Mẫu đồng hồ Rolex Oyster Perpetual 41 trong bộ sưu tập demo.' },
  { title: 'Explorer 40', brand: 'Rolex', price: 210000000, category: 'Nam', stock: 4, images: [photo('photo-1434056886845-dac89ffe9b56')], description: 'Mẫu đồng hồ Rolex Explorer 40 trong bộ sưu tập demo.' },
  { title: 'Yacht-Master 37', brand: 'Rolex', price: 275000000, category: 'Nữ', stock: 3, images: [photo('photo-1508685096489-7aacd43bd3b1')], description: 'Mẫu đồng hồ Rolex Yacht-Master 37 trong bộ sưu tập demo.' },

  { title: 'Seamaster Diver 300M', brand: 'Omega', price: 125000000, category: 'Nam', stock: 5, images: [photo('photo-1524805444758-089113d48a6d')], description: 'Mẫu đồng hồ Omega Seamaster Diver 300M trong bộ sưu tập demo.' },
  { title: 'Moonwatch Professional', brand: 'Omega', price: 190000000, category: 'Nam', stock: 4, images: [photo('photo-1522312346375-d1a52e2b99b3')], description: 'Mẫu đồng hồ Omega Moonwatch Professional trong bộ sưu tập demo.' },
  { title: 'Constellation', brand: 'Omega', price: 155000000, category: 'Nữ', stock: 5, images: [photo('photo-1523170335258-f5ed11844a49')], description: 'Mẫu đồng hồ Omega Constellation trong bộ sưu tập demo.' },
  { title: 'Aqua Terra 150M', brand: 'Omega', price: 165000000, category: 'Nam', stock: 4, images: [photo('photo-1434056886845-dac89ffe9b56')], description: 'Mẫu đồng hồ Omega Aqua Terra 150M trong bộ sưu tập demo.' },
  { title: 'De Ville Prestige', brand: 'Omega', price: 95000000, category: 'Nữ', stock: 5, images: [photo('photo-1508685096489-7aacd43bd3b1')], description: 'Mẫu đồng hồ Omega De Ville Prestige trong bộ sưu tập demo.' },

  { title: 'Santos de Cartier', brand: 'Cartier', price: 245000000, category: 'Nam', stock: 3, images: [photo('photo-1524805444758-089113d48a6d')], description: 'Mẫu đồng hồ Cartier Santos trong bộ sưu tập demo.' },
  { title: 'Ballon Bleu de Cartier', brand: 'Cartier', price: 180000000, category: 'Nữ', stock: 4, images: [photo('photo-1522312346375-d1a52e2b99b3')], description: 'Mẫu đồng hồ Cartier Ballon Bleu trong bộ sưu tập demo.' },
  { title: 'Panthère de Cartier', brand: 'Cartier', price: 225000000, category: 'Nữ', stock: 3, images: [photo('photo-1523170335258-f5ed11844a49')], description: 'Mẫu đồng hồ Cartier Panthère trong bộ sưu tập demo.' },
  { title: 'Pasha de Cartier', brand: 'Cartier', price: 205000000, category: 'Nam', stock: 3, images: [photo('photo-1434056886845-dac89ffe9b56')], description: 'Mẫu đồng hồ Cartier Pasha trong bộ sưu tập demo.' },
  { title: 'Ronde Must de Cartier', brand: 'Cartier', price: 85000000, category: 'Nữ', stock: 5, images: [photo('photo-1508685096489-7aacd43bd3b1')], description: 'Mẫu đồng hồ Cartier Ronde Must trong bộ sưu tập demo.' },

  { title: 'Prospex Diver', brand: 'Seiko', price: 18000000, category: 'Nam', stock: 8, images: [photo('photo-1524805444758-089113d48a6d')], description: 'Mẫu đồng hồ Seiko Prospex Diver trong bộ sưu tập demo.' },
  { title: 'Presage Cocktail Time', brand: 'Seiko', price: 14500000, category: 'Nam', stock: 7, images: [photo('photo-1522312346375-d1a52e2b99b3')], description: 'Mẫu đồng hồ Seiko Presage Cocktail Time trong bộ sưu tập demo.' },
  { title: 'Seiko 5 Sports', brand: 'Seiko', price: 9000000, category: 'Nam', stock: 10, images: [photo('photo-1523170335258-f5ed11844a49')], description: 'Mẫu đồng hồ Seiko 5 Sports trong bộ sưu tập demo.' },
  { title: 'Astron GPS Solar', brand: 'Seiko', price: 32000000, category: 'Nam', stock: 5, images: [photo('photo-1434056886845-dac89ffe9b56')], description: 'Mẫu đồng hồ Seiko Astron GPS Solar trong bộ sưu tập demo.' },
  { title: 'King Seiko', brand: 'Seiko', price: 28000000, category: 'Nam', stock: 5, images: [photo('photo-1508685096489-7aacd43bd3b1')], description: 'Mẫu đồng hồ Seiko King Seiko trong bộ sưu tập demo.' },
];

// Use a local product photo whenever an uploads filename matches the product title.
for (const product of demoProducts) {
  const imageUrl = localPhoto(product.title);
  if (imageUrl) product.images = [imageUrl];
}

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const existing = await Product.find({}, 'brand title').lean();
    const existingKeys = new Set(existing.map(product => `${product.brand.toLocaleLowerCase()}::${product.title.toLocaleLowerCase()}`));
    const missing = demoProducts.filter(product => !existingKeys.has(`${product.brand.toLocaleLowerCase()}::${product.title.toLocaleLowerCase()}`));
    if (missing.length) await Product.insertMany(missing);
    const withLocalImages = demoProducts.filter(product => localPhoto(product.title));
    if (withLocalImages.length) {
      await Product.bulkWrite(withLocalImages.map(({ title, brand, images }) => ({
        updateOne: { filter: { title, brand }, update: { $set: { images } } },
      })));
    }
    console.log(`Inserted ${missing.length} missing demo products and linked ${withLocalImages.length} local product images; database now has ${await Product.countDocuments()} products.`);
  } catch (error) {
    console.error(`Unable to seed demo products: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
