const mongoose = require('mongoose') ;

const Schema = mongoose.Schema ;

const orderSchema = new Schema({
  user : {
    type : Schema.Types.ObjectId ,
    ref : 'User' ,
    required : true
  } ,
  items : [{
    product : {
      type : Schema.Types.ObjectId ,
      ref : 'Product' ,
      required : true
    },
    quantity : {type : Number , required : true} ,
    price : {type : Number , required : true}
  }] ,
  totalAmount : { type : Number , required : true} ,
  address: {
  city: { type: String, required: true },
  district: { type: String, required: true },
  street: { type: String, required: true },
  postalCode: { type: String, required: true },
  isDefault: { type: Boolean, default: false }
},
  status : {
    type : String ,
    enum : ['pending' , 'processing', 'shipped' , 'delivered' , 'cancelled' , 'refunded'] ,
    default : 'pending'
  } ,
  paymentMethod : {
    type : String ,
    enum : ['cash' , 'card'] ,
    required : true
  } ,
  paymentStatus : {
    type : String ,
    enum : ['pending' ,'paid' , 'failed'] ,
    default : 'pending'
  }
} , {timestamps : true}) ;

module.exports = mongoose.model('Order' , orderSchema) ;