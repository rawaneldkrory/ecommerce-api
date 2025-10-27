const { validationResult } = require('express-validator');
const Cart = require('../models/cart') ;
const Product = require('../models/product');
const User = require('../models/user');
const product = require('../models/product');

exports.addToCart = (req  , res , next) => {
  const errors = validationResult(req) ;
  if(!errors.isEmpty()){
    const error = new Error('Validation failed') ;
    error.statusCode = 422 ;
    error.data = errors.array() ;
    throw error ;
  }
 const userId = req.userId ;
 const productId = req.params.productId ;
 let cart ;
  Product.findById(productId)
    .then(productExist => {
      if(!productExist || productExist.isDeleted){
        const error = new Error('Product not found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      if(productExist.stock < 1){
        const error = new Error('Product out of stock') ;
        error.statusCode = 400 ;
        throw error ;
       }
      return Cart.findOne({user : userId}) ;
    }).then(foundCart => {
      if(!foundCart){
          cart = new Cart ({
          user : userId ,
          products : [{product : productId , quantity : 1}]
        }) ;
      }else{
        cart = foundCart ;
        const existingProduct = cart.products.find(item => item.product.toString() === productId) ;
        if(existingProduct){
          existingProduct.quantity += 1 ;
        }else{
          cart.products.push({product : productId , quantity : 1}) ;
        }
      }
      return cart.save() ;
    }).then(savedCart => {
       return savedCart.populate('products.product') ;
    }).then(populatedCart => {
       res.status(201).json({
        message : 'Product added to cart successfully' ,
        cartProducts : populatedCart.products
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.increaseQuantity = ( req , res , next) => {
  const userId = req.userId ;
  const productId = req.params.productId ;
  let productExist ;
  Product.findById(productId)
    .then(foundProduct => {
      if(!foundProduct || foundProduct.isDeleted){
         const error = new Error('Product not found') ;
         error.statusCode = 404 ;
         throw error ;
      }
      productExist = foundProduct ;
     return Cart.findOne({user : userId})
    }).then(cart => {
      if(!cart){
        const error = new Error('Cart not found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      const existingProduct = cart.products.find(item => item.product.toString() === productId) ;
      if(!existingProduct){
        const error = new Error('Product not found in the cart') ;
        error.statusCode = 404 ;
        throw error ;
      }
      if(productExist.stock < 1){
        const error = new Error('Cannot add more than available stock') ;
        error.statusCode = 400 ;
        throw error ;
       }
       existingProduct.quantity += 1 ;
      return cart.save() ;
    }).then(savedCart => {
      return savedCart.populate('products.product') ;
    }).then(populatedCart => {
      res.status(200).json({
        message : 'Product quantity increased successfully' ,
        cartProducts : populatedCart.products 
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.decreaseQuantity = (req , res , next) => {
  const userId = req.userId ;
  const productId = req.params.productId ;
  Product.findById(productId)
    .then(foundProduct => {
      if(!foundProduct || foundProduct.isDeleted === true){
         const error = new Error('Product not found') ;
         error.statusCode = 404 ;
         throw error ;
      }
      return Cart.findOne({user : userId}) ;
    }).then(cart => {
      if(!cart){
        const error = new Error('Cart not found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      const existingProduct = cart.products.find(item => item.product.toString() === productId) ;
      if(!existingProduct){
        const error = new Error('Product not found in the cart') ;
        error.statusCode = 404 ;
        throw error ;
      }
      if(existingProduct.quantity === 1) {
        cart.products = cart.products.filter(item => item.product.toString() !== productId)
      }else{
        existingProduct.quantity -= 1 ;
      }
      return cart.save() ;
    }).then(savedCart => {
      return savedCart.populate('products.product') ;
    }).then(populatedCart => {
      res.status(200).json({
        message : 'Product quantity decreased successfully' ,
        cartProducts : populatedCart.products
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    }) ;
};

exports.deleteProduct = ( req , res , next ) => {
  const userId = req.userId ;
  const productId = req.params.productId ;
     Cart.findOne({user : userId}) 
       .then(cart => {
      if(!cart){
        const error = new Error('Cart not found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      const existingProduct = cart.products.find(item => item.product.toString() === productId) ;
      if(!existingProduct){
        const error = new Error('Product not found in the cart') ;
        error.statusCode = 404 ;
        throw error ;
      }
      cart.products.pull({product : productId})
      return cart.save() ;
    }).then(savedCart => {
      return savedCart.populate('products.product') ;
    }).then(populatedCart => {
      res.status(200).json({
        message :'Product deleted successfully' ,
        cartProducts : populatedCart.products 
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.clearCart = ( req , res , next) => {
  const userId = req.userId ;
  Cart.findOneAndUpdate(
    {user : userId} ,
    {$set : {products : []}} ,
    {new : true}
  ).then(updatedCart => {
    if(!updatedCart){
      const error = new Error('Cart not found') ;
      error.statusCode = 404 ;
      throw error ;
    }
    res.status(200).json({
        message : 'Cart cleared successfully' ,
        cartProducts : updatedCart.products
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.getCart = ( req , res , next ) => {
  const userId = req.userId ;
  Cart.findOne({user : userId }).populate('products.product')
    .then(cart => {
      if(!cart){
       return res.status(200).json({
        message : 'Cart is empty' ,
        cartProducts : []
       })
      }
      res.status(200).json({
        message : 'Cart fetched successfully' ,
        cartProducts : cart.products
      });
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.getUserCart = (req , res , next) => {
  const userId = req.params.userId ;
  User.findById(userId)
    .then(user => {
      if(!user || user.isDeleted){
        const error = new Error('User not found or deleted') ;
        error.statusCode = 404 ;
        throw error ;
      }
    return Cart.findOne({user : userId}).populate('products.product') ;
    }).then(cart => {
      if(!cart){
       return res.status(200).json({
        message : 'Cart is empty' ,
        cartProducts : []
       })
      }
      res.status(200).json({
        message : 'User cart fetched successfully' ,
        cartProducts : cart.products 
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};