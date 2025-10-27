const {validationResult} = require('express-validator') ;
const User = require('../models/user') ;
const bcrypt = require('bcrypt') ;
const jwt = require('jsonwebtoken') ;
const crypto = require('crypto') ;
const blacklistedTokens = require('../utils/tokenBlacklist') ;

exports.signup = (req , res , next) => {
  const errors = validationResult(req) ;
  if(!errors.isEmpty()){
    const error = new Error('validation failed , entered data is incorrect') ;
    error.statusCode = 422 ;
    error.data = errors.array() ;
    throw error ;
  }
  const { email , name , password , phoneNumber , address } = req.body ;
  bcrypt.hash(password , 12 )
    .then(hashedPw => {
      const user = new User({
      email : email ,
      name : name ,
      password : hashedPw ,
      phoneNumber : phoneNumber ,
      address : [{
        city : address[0].city ,
        district : address[0].district ,
        street : address[0].street ,
        postalCode : address[0].postalCode ,
      }]
      })
      return user.save() ;
    }).then(user => {
      res.status(201).json({message : 'User created successfully' , user  : {
        userId : user._id ,
        email : user.email ,
        name : user.name 
      }}) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.login = (req , res , next) => {
  const errors = validationResult(req) ;
  if(!errors.isEmpty()){
    const error = new Error('Validation failed') ;
    error.statusCode = 422 ;
    error.data = errors.array() ;
    throw error ;
  }
  let loaduser ;
  const {email , password} = req.body ;
  User.findOne({email : email})
    .then(user => {
      if(!user){
        const error = new Error('user not found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      if(user.isDeleted){
        const error = new Error('Account has been deleted') ;
        error.statusCode = 403 ;
        throw error ;
      }
      loaduser = user ;
      return bcrypt.compare(password , user.password) ;
    }).then(isEqual => {
      if(!isEqual){
        const error = new Error('Email or password is incorrect') ;
        error.statusCode = 401 ;
        throw error ;
      }
     const token = jwt.sign({
      email : email ,
      userId : loaduser._id ,
      role : loaduser.role 
    }, process.env.JWT_SECRET 
  , {expiresIn : '1h'}) ;
  res.status(200).json({message : 'User logged in successfully' , userId : loaduser._id , token : token}) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.forgetPassword = (req , res , next) => {
  const errors = validationResult(req) ;
  if(!errors.isEmpty()){
    const error = new Error('Validation failed') ;
    error.statusCode = 422 ;
    error.data = errors.array()
    throw error ;
  }
  const email = req.body.email ;
  User.findOne({email : email})
    .then(user => {
      if(!user){
        const error = new Error('User not found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      const token = crypto.randomBytes(32).toString('hex') ;
      const tokenExpiry = Date.now() + 60 * 60 * 1000 ;
      user.resetToken = token ;
      user.resetTokenExpiration = tokenExpiry ;
      return user.save() ;
    }).then(user => {
      res.status(200).json({message : 'Reset link has been sent'}) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.resetPassword = (req , res , next ) => {
  const errors = validationResult(req) ;
  if(!errors.isEmpty()){
    const error = new Error('Validation failed') ;
    error.statusCode = 422 ;
    error.data = errors.array()
    throw error ;
  }
  let loadUser ;
  const {token , newPassword} = req.body ;
  User.findOne({
    resetToken : token ,
    resetTokenExpiration : { $gt : Date.now()}
  })
    .then(user => {
      if(!user){
      const error = new Error('Token is invalid') ;
      error.statusCode = 401 ;
      throw error ;
      }
      loadUser = user ;
      return bcrypt.hash(newPassword , 12) ;
    }).then(hashedPw => {
     loadUser.password = hashedPw ;
     loadUser.resetToken = undefined ;
     loadUser.resetTokenExpiration = undefined ;
     return loadUser.save() ;
    }).then(user => {
      res.status(200).json({message : 'Password has changed successfully' , userId : user._id}) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.updateUser = (req , res , next) => {
  const errors = validationResult(req) ;
  if(!errors.isEmpty()){ 
    const error = new Error('Validation failed') ;
    error.statusCode = 422 ;
    error.data = errors.array() ;
    throw error ;
  }
  const userId = req.params.userId ;
  if(req.userId.toString() !== userId.toString()){
    const error = new Error('Not authorized') ;
    error.statusCode = 403 ;
    throw error ;
  }
  const allowedFields = ['name' , 'phoneNumber'] ;
  const updates = req.body ;
  
  const invalidUpdates = Object.keys(updates).filter( key => !allowedFields.includes(key)) ;
  if(invalidUpdates.length > 0){
    return res.status(400).json({message : `You are not allowed to update these fields: ${invalidUpdates.join(',')}`}) ;
  }

  const validUpdates = {} ;
  Object.keys(updates).forEach(key => {
    if(allowedFields.includes(key)){
      validUpdates[key] = updates[key] ;
    }
  }) ;
   if(Object.keys(validUpdates).length === 0){
    return res.status(400).json({message : 'No valid fields provided for update'})
   }
   User.findByIdAndUpdate(userId , {$set : validUpdates} , {new : true , runValidators : true})
     .then(user => {
      if(!user){
        const error = new Error('User not found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      res.status(200).json({message : 'User updated successfully' ,
        user : {
         userId : user._id ,
         email : user.email ,
         name : user.name ,
         phoneNumber : user.phoneNumber
        }
      }) ;
     }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
     });
};

exports.changePassword = (req , res , next) => {
  const errors = validationResult(req) ;
  if(!errors.isEmpty()){
    const error = new Error('validation failed') ;
    error.statusCode = 422 ;
    error.data = errors.array() ;
    throw error ;
  }
  const userId = req.userId ;
  const {currentPassword , newPassword} = req.body ;
  let loadUser ;
  User.findById(userId)
    .then(user => {
      if(!user || user.isDeleted){
        const error = new Error('User not found or deleted');
        error.statusCode = 404 ;
        throw error ;
      }
      loadUser = user ;
     return bcrypt.compare(currentPassword , user.password) ;
    }).then(isEqual => {
      if(!isEqual){
        const error = new Error('currentPassword is not correct') ;
        error.statusCode = 401 ;
        throw error ;
      }
      if(currentPassword === newPassword){
        const error = new Error('Password did not change') ;
        error.statusCode = 401 ;
        throw error ;
      }
     return bcrypt.hash(newPassword , 12) ;
    }).then(hashedPw => {
      loadUser.password = hashedPw ;
        return loadUser.save() ;
    }).then(user => {
      res.status(200).json({message : 'Password is changed successfully' , userId : user._id}) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ; 
    });
};

exports.logout = (req , res , next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '') ;
  if(!token){
    const error = new Error('No token provided') ;
    error.statusCode = 401 ;
    throw error ;
  }
  blacklistedTokens.push(token) ;
  res.status(200).json({message : 'User logged out succesfully'});
};

exports.deleteAccount = (req , res , next) => {
  const userId = req.params.userId ;
  if(req.userId.toString() !== userId.toString()){
    const error = new Error('Not authorized') ;
    error.statusCode = 403 ;
    throw error ;
  }
  User.findById(userId)
    .then(user => {
      if(!user || user.isDeleted){
        const error = new Error('User not found or already deleted') ;
        error.statusCode = 404 ;
        throw error ;
      }
      user.isDeleted = true ;
      return user.save() ;
    }).then(result => {
      res.status(200).json({message : 'Account is deleted successfully'}) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};