const mongoose = require('mongoose') ;

const Schema = mongoose.Schema ;

const userSchema = new Schema({
 email : {
  type : String ,
  required : true   ,
  unique : true
 } ,
 name : {
  type : String ,
  required : true
 } ,
 password : {
  type : String ,
  required : true
 } ,
 phoneNumber : {
  type : String ,
  required : true 
 },
 isDeleted : {
  type : Boolean ,
  default : false
 } ,
 address : [{
   city : { type : String , required : true} ,
   district : { type : String , required : true } ,
   street : {type : String , required : true } ,
   postalCode : {type : String , required : true} ,
   isDefault : { type : Boolean , default : false}
 }],
 role : {
  type : String ,
  enum : ['admin' , 'user'] ,
  default : 'user'
 } ,
 resetToken : String ,
 resetTokenExpiration : Date 
} ,
{timestamps : true}) ;

module.exports = mongoose.model('User' , userSchema) ;