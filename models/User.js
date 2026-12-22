const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  email: {type:String,required:true,unique:true}, username: String, token: String, hash: String, salt: String,
  passwordVersion: Number, tokenHash: String, tokenExpiresAt: Date,
  favorites: {type:[Number],default:[]}
});
module.exports = mongoose.model('User', schema);
