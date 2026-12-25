const mongoose = require('mongoose');
const dns = require('dns');
dns.setServers(["1.1.1.1", "8.8.8.8"]);
mongoose.set('strictQuery', false);
const connnectDB = async (url) => {
  try {
    await mongoose.connect(url);
    console.log('mongoose connected');

  } catch (err) {
    console.log(err);
  }
}
module.exports = connnectDB;