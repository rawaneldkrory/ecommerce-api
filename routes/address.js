const express = require('express') ;

const router = express.Router() ;

const isauth = require('../middleware/isauth') ;

const isAdmin = require('../middleware/isadmin') ;

const { body } = require('express-validator') ;

const addressControllers = require('../controllers/address') ;

router.post('/add-new-address' ,isauth , [
body('city') 
  .notEmpty()
  .withMessage('City is required') 
  .isLength({min : 3})
  .withMessage('City must be at least 3 characters')
  .trim() ,

body('district')
  .notEmpty()
  .withMessage('District is required')
  .isLength({min : 3})
  .withMessage('District must be at least 3 characters')
  .trim() ,

body('street')
  .notEmpty()
  .withMessage('Street is required')
  .trim() ,

body('postalCode')
  .notEmpty()
  .withMessage('Postal code is required')
  .isPostalCode('any')
  .withMessage('Invalid postal code format')
  .trim()
] , addressControllers.addNewAddress) ;


router.patch('/update-address/:addressId' , isauth , [
  body('city') 
  .optional({checkFalsy : true})
  .notEmpty().withMessage('City is required')
  .isLength({min : 3})
  .withMessage('City must be at least 3 characters')
  .trim() ,

body('district')
  .optional({checkFalsy : true})
  .notEmpty().withMessage('District is required')
  .isLength({min : 3})
  .withMessage('District must be at least 3 characters')
  .trim() ,

body('street')
  .optional({checkFalsy : true})
  .notEmpty().withMessage('Street is required')
  .trim() ,

body('postalCode')
  .optional({checkFalsy : true})
  .notEmpty().withMessage('PostalCode is required')
  .isPostalCode('any')
  .withMessage('Invalid postal code format')
  .trim()
] , addressControllers.updateAddress) ;

router.patch('/set-default-address/:addressId' , isauth , addressControllers.setDefaultAddress) ;

router.delete('/delete-address/:addressId' , isauth , addressControllers.deleteAddress ) ;

router.get('/get-addresses' , isauth , addressControllers.getAddresses) ;

router.get('/get-single-address/:addressId' , isauth , addressControllers.getSingleAddress) ;

router.get('/get-default-address' , isauth , addressControllers.getDefaultAddress) ;

router.get('/get-user-addresses/:userId' , isauth , isAdmin , addressControllers.getUserAddresses) ;

module.exports = router ;