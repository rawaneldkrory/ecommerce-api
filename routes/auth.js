 const express = require('express') ;

 const {body} = require('express-validator') ;

 const User = require('../models/user') ;

 const authControllers = require('../controllers/auth') ;

 const isauth = require('../middleware/isauth') ;

 const router = express.Router() ;

 router.post('/signup' ,[
  body('email')
   .isEmail()
   .notEmpty()
   .withMessage('Email is required')
   .normalizeEmail()
   .custom((value)=> {
     return User.findOne({email : value})
      .then(user => {
        if(user){
          return Promise.reject('Email already exist') ;
        }
      })
   }) ,
  body('name')
   .notEmpty()
   .withMessage('Name is required')
   .isLength({min : 3})
   .withMessage('Minimum length is 3')
   .trim()  ,
  body('password')
   .notEmpty()
   .withMessage('password is required')
   .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/)
   .withMessage('Password must be at least 8 characters long and contain at least one letter and one number')
   .custom((value , {req})=>{
      if(req.body.confirmedPassword !== value) {
        return Promise.reject('Password has to match confirmedPassword') ;
      }
      return true ;
   })
   .trim() ,
  body('phoneNumber')
    .notEmpty() 
    .withMessage('phone number is required')
    .matches(/^01[0-9]{9}$/)
    .withMessage('Invalid Egyptian phone number') ,
  body('address')
    .custom((value)=> {
      if(!value || !value[0]){
        throw new Error('Address is required')
      }
     const addr = value[0] ;
     if(!addr.city) throw new Error('City is required') ;
     if(!addr.district) throw new Error('District is required') ;
     if(!addr.street) throw new Error('Street is required') ;
     if(!addr.postalCode) throw new Error ('PostalCode is required') ;
     return true ;
    })
 ] , authControllers.signup) ;

 router.post('/login',[
  body('email')
   .isEmail()
   .notEmpty()
   .withMessage('Email is required') ,
  body('password')
   .notEmpty()
   .withMessage('Password is required')
 ] , authControllers.login);

 module.exports = router ;

  router.post('/forget-password' , [
    body('email')
      .notEmpty()
      .withMessage('Email is required')
      .isEmail()
  ] , authControllers.forgetPassword) ;

  router.post('/reset-password',[
    body('newPassword')
      .notEmpty()
      .withMessage('Password is required')
      .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/)
      .withMessage('Password must be at least 8 characters long and contain at least one letter and one number')
      .custom((value , {req}) => {
        if(req.body.confirmedPassword !== value){
          return Promise.reject('Password has to match confirmedPassword') ;
        }
        return true ;
      })
      .trim()
  ] , authControllers.resetPassword) ;

  router.patch('/update-user/:userId' , isauth , [
  body('name')
   .optional({checkFalsy : true})
   .notEmpty().withMessage('Name is required')
   .isLength({min : 3})
   .withMessage('Minimum length is 3')
   .trim()  ,

  body('phoneNumber')
    .optional({checkFalsy : true})
    .notEmpty().withMessage('Phone number is required')
    .matches(/^01[0-9]{9}$/)
    .withMessage('Invalid Egyptian phone number') 
  ] , authControllers.updateUser) ;

  router.patch('/change-password' , isauth , [
    body('currentPassword')
     .notEmpty()
     .withMessage('Current password is required') ,

    body('newPassword')
     .notEmpty()
     .withMessage('password is required')
     .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/)
     .withMessage('Password must be at least 8 characters long and contain at least one letter and one number')
     .custom((value , {req})=>{
      if(req.body.confirmedPassword !== value) {
        return Promise.reject('Password has to match confirmedPassword') ;
      }
        return true ;
   })
     .trim() ,
  ] , authControllers.changePassword);

  router.post('/logout' , isauth , authControllers.logout) ;

  router.delete('/delete-account/:userId' , isauth , authControllers.deleteAccount) ;

  module.exports = router ;
