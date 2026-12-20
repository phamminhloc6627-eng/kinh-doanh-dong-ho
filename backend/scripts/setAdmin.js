require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const email = 'phamminhloc6627@gmail.com';
    const user = await User.findOneAndUpdate(
      { email },
      { role: 'admin' },
      { new: true }
    );
    if (!user) {
      console.log(`User ${email} not found in database.`);
    } else {
      console.log(`Success! Updated user ${user.email} (${user.name}) to role: ${user.role}`);
    }
  } catch (error) {
    console.error('Error updating user role:', error.message);
  } finally {
    await mongoose.disconnect();
  }
})();
