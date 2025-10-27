const { validationResult } = require('express-validator');
const Category = require('../models/category') ;

exports.addCategory = (req , res , next) => {
 const errors = validationResult(req) ;
 if(!errors.isEmpty()){
  const error = new Error('Validation failed') ;
  error.statusCode = 422 ;
  error.data = errors.array() ;
  throw error ;
 }
 const { name , description } = req.body ;
  Category.findOne({name : name})
    .then(category => {
      if(category){
        const error = new Error('This category is already exist') ;
        error.statusCode = 409 ;
        throw error ;
      }
      const newCategory = new Category({
        name : name ,
        description : description
      }) ;
       return newCategory.save() ;
    }).then(newCategory => {
      res.status(201).json({
        message : 'Category added successfully' ,
        category : newCategory }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.editCategory = ( req , res , next) => {
  const errors = validationResult(req) ;
  if(!errors.isEmpty()){
  const error = new Error('Validation failed') ;
  error.statusCode = 422 ;
  error.data = errors.array() ;
  throw error ;
 }
 const categoryId = req.params.categoryId ;
 const { name , description} = req.body ;
 Category.findById(categoryId)
   .then(category => {
    if(!category || category.isDeleted){
      const error = new Error('Category not found or has been deleted') ;
      error.statusCode = 404 ;
      throw error ;
    }
    if(name && name !== category.name){
       return Category.findOne({name : name , _id : { $ne : categoryId}})
         .then(existingCategory => {
          if(existingCategory){
            const error = new Error('This category is already exist') ;
            error.statusCode = 409 ;
            throw error ;
          }
          category.name = name ;
          if(description){
            category.description = description ;
          }
          return category.save() ;
         }) ;
    }else{
      if(description){
        category.description = description ;
      }
      return category.save() ;
    }
   }).then(updatedCategory => {
    res.status(200).json({
      message : 'Category updated successfully' ,
      category : updatedCategory
    }) ;
   }).catch(err => {
    if(!err.statusCode){
      err.statusCode = 500 ;
    }
    next(err) ;
   });
};

exports.deleteCategory = ( req , res , next) => {
  const categoryId = req.params.categoryId ;
  Category.findById(categoryId)
    .then(category => {
      if(!category || category.isDeleted){
        const error = new Error('Category not found or already deleted') ;
        error.statusCode = 404 ;
        throw error ;
      }
      category.isDeleted = true ;
      return category.save() ;
    }).then(() => {
      res.status(200).json({message : 'Category deleted successfully'}) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.getCategory = (req , res , next) => {
  const categoryId = req.params.categoryId ;
  Category.findById(categoryId)
    .then(category => {
      if(!category || category.isDeleted){
        const error = new Error('Category not found or deleted') ;
        error.statusCode = 404 ;
        throw error ;
      }
      res.status(200).json({
        message : 'Category fetched successfully' ,
        category : category
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.getCategories = (req , res , next) => {
  Category.find({isDeleted : false})
    .then(categories => {
      if(!categories || categories.length === 0){
        const error = new Error('No categories found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      res.status(200).json({
        message : 'Categories fetched successfully' ,
        categories : categories
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};