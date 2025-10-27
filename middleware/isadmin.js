module.exports = (req , res , next) => {
  if(req.role !== 'admin'){
     const error = new Error('Not authorized , Admins only') ;
     error.statusCode = 403 ;
     throw error ;
  }
  next() ;
}