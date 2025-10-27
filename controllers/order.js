const User = require('../models/user') ;
const Cart = require('../models/cart') ;
const Order = require('../models/order');

exports.placeOrder = ( req , res , next) => {
 const paymentMethod = req.body.paymentMethod ;
 const userId = req.userId ;
 const cartId = req.params.cartId ;
 let defaultAddress ;
 let savedOrder ;
      if(!['cash' , 'card'].includes(paymentMethod)){
        const error = new Error('Invalid payment method') ;
        error.statusCode = 400 ;
        throw error ;
       }
  User.findById(userId)
    .then(user => {
      if(!user || user.isDeleted){
        const error = new Error('User not found or deleted') ;
        error.statusCode = 404 ;
        throw error ;
      }
     defaultAddress = user.address.find(addr => addr.isDefault) ;
      return Cart.findById(cartId).populate('products.product') ;
    }).then(cart => {
      if(!cart) {
        const error = new Error('Cart not found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      const totalAmount = cart.products.reduce((sum , item)  => {
        return sum + item.product.price * item.quantity ;
      } , 0) ;
       const order = new Order({
        user : userId ,
        address :defaultAddress ,
        items : cart.products.map(item => ({
          product : item.product._id ,
          quantity : item.quantity ,
          price : item.product.price 
        })) ,
        totalAmount : totalAmount ,
        status : paymentMethod === 'cash' ? 'processing' : 'pending' ,
        paymentMethod  ,
        paymentStatus : 'pending'
       }) ;
       return order.save() ;
    }).then(order => {
      savedOrder = order ;
      return Cart.findByIdAndDelete(cartId) ;
    }).then(() => {
      res.status(201).json({
        message : 'Order placed successfully' ,
        order : savedOrder }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.deleteOrder = ( req , res , next ) => {
  const userId = req.userId ;
  const orderId = req.params.orderId ;
  Order.findOne({ _id : orderId  ,user : userId })
    .then(order => {
      if(!order){
        const error= new Error('Order not found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      if(order.paymentMethod === 'card' && order.paymentStatus === 'paid'){
        order.status = 'refunded' ;
      }else if(order.status === 'processing' || order.status === 'pending') {
        order.status = 'cancelled'
      }else{
        const error = new Error('Not allowed to delete the order') ;
        error.statusCode = 400 ;
        throw error ;
      }
     return order.save() ;
    }).then(order => {
      res.status(200).json({message : `Order ${order.status === 'refunded' ? 'refunded' : 'cancelled'} successfully`});
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.getOrderDetails = ( req , res , next ) => {
  const userId = req.userId ;
  const orderId = req.params.orderId ;
  Order.findOne({_id : orderId , user : userId})
    .then(order => {
      if(!order){
        const error = new Error('Order not found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      res.status(200).json({
        message : 'Order fetched successfully' ,
        orderDetails : order
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    }) ;
} ;

exports.getOrders = ( req , res , next ) => {
  const userId = req.userId ;
  Order.find({user : userId})
    .then(orders => {
      if(orders.length === 0){
        return res.status(200).json({message : 'There are no orders'}) ;
      }
      res.status(200).json({
        message : 'Orders fetched successfully' ,
        orders : orders
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    }) ;
};

exports.getUsersOrders = ( req , res , next ) => {
  Order.find()
    .then(orders => {
      if(orders.length === 0){
       return res.status(200).json({message : 'There are no orders'}) ;
      }
      res.status(200).json({
        message : 'Orders fetched successfully' ,
        orders : orders
      });
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.getUserOrderDetails = ( req , res , next ) => {
  const orderId = req.params.orderId ;
  Order.findById(orderId)
    .then(order => {
      if(!order){
        const error = new Error('Order not found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      res.status(200).json({
        message : 'User order fetched successfully' ,
        order 
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.updateOrderStatus = ( req , res , next ) => {
  const orderId = req.params.orderId ;
  const {paymentStatus , paymentMethod} = req.body ;

  if(!['pending' ,'paid' , 'failed'].includes(paymentStatus)){
    const error = new Error('Invalid payment status') ;
    error.statusCode = 400 ;
    throw error ;
  }
  if(!['cash' , 'card'].includes(paymentMethod)){
    const error = new Error('Invalid payment method') ;
    error.statusCode = 400 ;
    throw error ;
  }

  Order.findById(orderId)
    .then(order => {
      if(!order){
        const error = new Error('Order not found') ;
        error.statusCode = 404 ;
        throw error ;
      }
     order.paymentStatus = paymentStatus ;
     order.paymentMethod = paymentMethod ;
     if(paymentMethod === 'cash'){
      order.status = 'processing' ;
     }else{
      if(paymentStatus === 'paid'){
        order.status = 'processing' ;
      } else {
        order.status = 'pending' ;
      }
     }
     return order.save() ;
    }).then(savedOrder => {
      res.status(200).json({
        message : 'Order status updated successfully' ,
        updatedOrder : savedOrder
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};