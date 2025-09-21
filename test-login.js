require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./server/models/User');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  console.log('Connected to MongoDB');
  
  // Test email search
  const testEmail = 'gshanmukhasriram3@gmail.com';
  console.log('Searching for user with email:', testEmail);
  
  // Normal search
  const user = await User.findOne({ email: testEmail });
  console.log('Normal search result:', user ? 'Found' : 'Not found');
  
  // Case insensitive search
  const caseInsensitiveUser = await User.findOne({ 
    email: { $regex: new RegExp(`^${testEmail}$`, 'i') } 
  });
  console.log('Case insensitive search result:', caseInsensitiveUser ? 'Found' : 'Not found');
  
  // All users
  const allUsers = await User.find({}, 'email name');
  console.log('All users in database:', allUsers);
  
  mongoose.connection.close();
});