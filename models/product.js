const mongoose = require('mongoose') ;

const Schema = mongoose.Schema ;

const productSchema = new Schema ({
  name : {
    type : String ,
    required : true ,
    trim : true 
  } ,
  description : {
    type : String ,
    required : true  ,
    trim : true
  } ,
  price : {
    type : Number ,
    required : true ,
    min : 0
  },
  images : {
   type : [String] ,
   required : true
  } ,
  stock : {
    type : Number ,
    required : true ,
    min : 0
  } ,
  category : {
    type : Schema.Types.ObjectId ,
    ref : 'Category' ,
    required : true
  } ,
  isDeleted : {
    type : Boolean ,
    default : false
  }
} , {timestamps : true}) ;

module.exports = mongoose.model('Product' , productSchema) ;