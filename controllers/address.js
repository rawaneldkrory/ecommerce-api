const User = require('../models/user') ;
const {validationResult} = require('express-validator') ;

exports.addNewAddress = (req , res , next) => {
  const errors = validationResult(req) ;
  if(!errors.isEmpty()){
    const error = new Error('Validation failed') ;
    error.statusCode = 422 ;
    error.data = errors.array() ;
    throw error ;
  }
  const userId = req.userId ;
  const {city , district , street , postalCode} = req.body ;
  User.findById(userId)
    .then(user => {
      if(!user || user.isDeleted){
        const error = new Error('User not found or deleted') ;
        error.statusCode = 404 ;
        throw error ;
      }
      const isDuplicate = user.address.some(addr => 
        addr.city === city && addr.district === district && addr.street === street && addr.postalCode === postalCode
      );
      if(isDuplicate){
        const error = new Error('This address already exist') ;
        error.statusCode = 409 ;
        throw error ;
      };
      user.address.push({city , district , street , postalCode}) ;
      return user.save() ;
    }).then(user => {
      res.status(201).json({
        message : 'Address is added successfully' ,
        address : user.address[user.address.length - 1]
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.updateAddress = ( req , res , next) => {
  const errors = validationResult(req) ;
   if(!errors.isEmpty()){
    const error = new Error('Validation failed') ;
    error.statusCode = 422 ;
    error.data = errors.array() ;
    throw error ;
   }
   const userId = req.userId ;
   const addressId = req.params.addressId ;
   const updates = req.body ;
   const allowedFields = ['city' , 'district' , 'street' , 'postalCode'] ;
   User.findById(userId)
     .then(user => {
      if(!user || user.isDeleted){
        const error = new Error('User not found or deleted') ;
        error.statusCode = 404 ;
        throw error ;
      }
      const address = user.address.id(addressId) ;
      if(!address){
        const error = new Error('Address not found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      const isDuplicate = user.address.some(addr => 
        addr._id.toString() !== addressId.toString() &&
        addr.city === (updates.city || address.city) &&
        addr.district === (updates.district || address.district) &&
        addr.street === (updates.street || address.street) &&
        addr.postalCode === (updates.postalCode || address.postalCode)
      ) ;
      if(isDuplicate){
        const error = new Error('This address already exist') ;
        error.statusCode = 409 ;
        throw error;
      }
      Object.keys(updates).forEach(key => {
        if(allowedFields.includes(key)){
           address[key] = updates[key] ;
        }
      }) ;
      return user.save() ;
     }).then(user => {
      const updatesAddress = user.address.id(addressId) ;
       res.status(200).json({
        message : 'Address is updated successfully' ,
        address : updatesAddress
       }) ;
     }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
       next(err) ;
     });
};

exports.setDefaultAddress = ( req , res , next) => {
  const userId = req.userId ;
  const addressId = req.params.addressId ;
  User.findById(userId)
    .then(user => {
      if(!user || user.isDeleted){
        const error = new Error('User not found or deleted') ;
        error.statusCode = 404 ;
        throw error ;
      }
       const address = user.address.id(addressId) ;
       if(!address){
        const error = new Error('Address not found') ;
        error.statusCode = 404 ;
        throw error ;
       }
       if(address.isDefault){
        return res.status(200).json({
          message : 'This address is already default' ,
          defaultAddress : address
        }) ;
       };
       user.address.forEach(addr => addr.isDefault= false) ;

       address.isDefault = true ;
        return user.save() ;
    }).then(user => {
      const defaultAddress = user.address.id(addressId) ;
      res.status(200).json({
        message : 'Default address set successfully' ,
        defaultAddress : defaultAddress
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.deleteAddress = (req , res , next) => {
  const userId = req.userId ;
  const addressId = req.params.addressId ;
  User.findById(userId)
    .then(user => {
      if(!user || user.isDeleted){
        const error = new Error('User not found or deleted') ;
        error.statusCode = 404 ;
        throw error ;
      }
      if(user.address.length === 1){
        const error = new Error('You can not delete your only address') ;
        error.statusCode =  401 ;
        throw error ;
      }
       const address = user.address.id(addressId) ;
       if(!address){
        const error = new Error('Address not found') ;
        error.statusCode = 404 ;
        throw error ;
       }
       const wasDefault = address.isDefault ;
       user.address.pull({_id : addressId}) ;
       return user.save()
         .then(user => {
          if(wasDefault && user.address.length > 0 ){
            user.address[0].isDefault = true ;
          } 
          return user.save() ;
         })
    }).then(() => {
      res.status(200).json({message : 'Address is deleted successfully'}) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.getAddresses = ( req , res , next) => {
  const userId = req.userId ;
  User.findById(userId).select('address isDeleted')
    .then(user => {
      if(!user || user.isDeleted){
        const error = new Error('User not found or deleted') ;
        error.statusCode = 404 ;
        throw error ;
      }
      res.status(200).json({
        message : 'Addresses fetched successfully' ,
        addresses : user.address
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.getSingleAddress = (req , res , next ) => {
  const userId = req.userId ;
  const addressId = req.params.addressId ;
  User.findById(userId).select('address isDeleted')
    .then(user => {
      if(!user || user.isDeleted){
        const error = new Error('User not found or deleted') ;
        error.statusCode = 404 ;
        throw error ;
      }
      const address = user.address.id(addressId) ;
      if(!address){
        const error = new Error('Address not found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      res.status(200).json({
        message : 'Address fetched successfully' ,
        address : address
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.getDefaultAddress = ( req , res , next ) => {
  const userId = req.userId ;
  User.findById(userId).select('address isDeleted')
    .then(user => {
      if(!user || user.isDeleted){
        const error = new Error('User not found or deleted') ;
        error.statusCode = 404 ;
        throw error ;
      }
      const defaultAddress = user.address.find(addr => addr.isDefault) ;
      if(!defaultAddress){
        const error = new Error('Default address not found') ;
        error.statusCode = 404 ;
        throw error ;
      }
      res.status(200).json({
        message : 'Default address is fetched successfully' ,
        defaultAddress : defaultAddress
      }) ;
    }).catch(err => {
      if(!err.statusCode){
        err.statusCode = 500 ;
      }
      next(err) ;
    });
};

exports.getUserAddresses = ( req , res , next ) => {
  const userId = req.params.userId ;
   User.findById(userId).select('address isDeleted')
     .then(user => {
       if(!user || user.isDeleted){
        const error = new Error('User not found or deleted') ;
        error.statusCode = 404 ;
        throw error ;
      }
      res.status(200).json({
        message : 'User addresses fetched successfully' ,
        addresses : user.address
      }) ;
     }).catch(err => {
      if(!err.statusCode) {
        err.statusCode = 500 ;
      }
      next(err) ;
     });
};