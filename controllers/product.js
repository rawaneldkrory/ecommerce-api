const { validationResult } = require("express-validator") ;
const Product = require('../models/product') ;
const fs = require('fs') ;
const path = require('path') ;

exports.addProduct = (req , res , next) => {
  const errors = validationResult(req) ;
  if(!errors.isEmpty()){
    const error = new Error('Validation failed') ;
    error.statusCode = 422 ;
    error.data = errors.array() ;
    throw error ;
  }
  const {name , description , price , stock , category} = req.body ;
  const images = req.files ;
  if(!images || images.length === 0){
    const error = new Error('At least one image is required') ;
    error.statusCode = 400 ;
    throw error ;
  }
  Product.findOne({name : name , category : category , isDeleted : false}) 
   .then(isfound => {
     if(isfound){
      const error = new Error('Product is already found') ;
      error.statusCode = 400 ;
      throw error ;
     }
     const imagePaths = images.map(file => file.path)
     const product = new Product({
      name ,
      description : description || '' ,
      price : parseFloat(price) ,
      stock : parseInt(stock , 10) || 0 ,
      category  ,
      images : imagePaths
     }) ;
     return product.save() ;
   }).then(savedProduct => {
    res.status(201).json({message : 'Product created successfully' , productId : savedProduct._id}) ;
   }).catch(err => {
    if(!err.statusCode){
      err.statusCode = 500 ;
    }
    next(err) ;
   });
};

 exports.editProduct = ( req , res , next) => {
  const errors = validationResult(req) ;
  if(!errors.isEmpty()){
    const error = new Error('Validation failed') ;
    error.statusCode = 422 ;
    error.data = errors.array() ;
    throw error ;
  }
  const productId = req.params.productId ;
  const updates = req.body ;
  const allowedFields = ['name' , 'description' , 'price' , 'stock' , 'category'] ;
  const validUpdates = {} ;
  Object.keys(updates).forEach(key => {
    if(allowedFields.includes(key)){
      let value = updates[key] ;
      if(key === 'price') value = parseFloat(value) ;
      if(key === 'stock') value = parseInt(value , 10) ;
      validUpdates[key] = value ;
    }
  }) ;
  let imagePaths ;
  if(req.files && req.files.length > 0){
    const images = req.files ;
    imagePaths = images.map(file => file.path) ;
  }
  Product.findById(productId)
    .then(product => {
      if(!product || product.isDeleted){
        const error = new Error('Product not found or is deleted') ;
        error.statusCode = 404 ;
        throw error ;
      }
      if(imagePaths){
        if(product.images && product.images.length > 0){
          product.images.forEach(img => clearImage(img)) ;
        }
        product.images = imagePaths ;
      }
       Object.keys(validUpdates).forEach(key => {
         product[key] = validUpdates[key] ;
       }) ;
       return product.save() ;
    }).then(updatedProduct => {
      res.status(200).json({message : 'Product updated successfully' , productId : updatedProduct._id}) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.deleteProduct = (req , res , next) => {
  const productId = req.params.productId ;
  Product.findById(productId)
    .then(product => {
      if(!product || product.isDeleted){
        const error = new Error('Product not found or has already been deleted') ;
        error.statusCode = 404 ;
        throw error ;
      }
      if(product.images && product.images.length > 0){
        product.images.forEach(img => clearImage(img)) ;
      }
      product.isDeleted = true ;
      return product.save() ;
    }).then(() => {
      res.status(200).json({message : 'Product deleted successfully'}) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};


exports.getProducts = (req , res , next) => {
   Product.find({isDeleted : false})
    .then(products => {
      if(products.length === 0){
        const error = new Error('No products found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      res.status(200).json({
        message :'Products fetched successfully' ,
        count : products.length ,
        products
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    }) ;
};


exports.getProduct = (req , res , next) => {
  const productId = req.params.productId ;
  Product.findById(productId)
    .then(product => {
      if(!product || product.isDeleted) {
        const error = new Error('Product not found or deleted') ;
        error.statusCode = 404 ;
        throw error ;
      }
      res.status(200).json({
        message : 'Product fetched successfully' ,
        product
       }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.searchProducts = (req , res , next ) => {
 const {name , category} = req.query ;
 const filter = {isDeleted : false} ;
 if(name){
   filter.name = {$regex : name , $options : 'i'}
 }
 if(category){
  filter.category = category ;
 }
  Product.find(filter)
    .then(products => {
      if(products.length === 0) {
        const error = new Error('No products found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      res.status(200).json({
        message : 'products fetched successfully' ,
        products
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};


const clearImage = filePath => {
  filePath = path.join(__dirname , '..' , filePath) ;
  fs.unlink(filePath , err => console.log(err)) ;
} ;