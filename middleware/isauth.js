const jwt = require('jsonwebtoken') ;
const User = require('../models/user') ;
const blacklistedTokens = require('../utils/tokenBlacklist') ;

module.exports = async (req , res , next) => {
  const authHeader = req.get('Authorization') ;
  if(!authHeader){
    const error = new Error('Not authenticated') ;
    error.statusCode = 401 ;
    throw error ;
  }
  const token = authHeader.split(' ')[1] ;
  if(blacklistedTokens.includes(token)){
    const error = new Error('You have been logged out. Please log in again') ;
    error.statusCode = 401 ;
    throw error ;
  }
  let decodedToken ;
  try{
  decodedToken = jwt.verify(token , process.env.JWT_SECRET) ;
  }catch(err){
    if(!err.statusCode){
      err.statusCode = 401 ;
    }
    throw err ;
  }
  if(!decodedToken){
    const error = new Error('Not authenticated') ;
    error.statusCode = 401 ;
    throw error ;
  }

  try{
    const user = await User.findById(decodedToken.userId) ;
    if(!user || user.isDeleted){
       const error = new Error('Account deleted or not found') ;
       error.statusCode = 403 ;
       throw error ;
    }
  }catch(err){
   if(!err.statusCode){
    err.statusCode = 500 ;
   }
   return next(err) ;
  }
  req.userId = decodedToken.userId ;
  req.role = decodedToken.role ;
  next() ;
}