const express = require('express') ;

const router = express.Router() ;

const {body} = require('express-validator') ;

const isauth = require('../middleware/isauth') ;

const isAdmin = require('../middleware/isadmin') ;

const productControllers = require('../controllers/product') ;

router.post('/add-product' , isauth , isAdmin , [
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .isLength({min : 3 , max : 50})
    .withMessage('Name must be between 3 and 50 characters')
    .trim() ,
  body('description')
    .optional({checkFalsy : true}) 
    .isString()
    .withMessage('Description must be a string')
    .isLength({min : 5 , max : 200})
    .withMessage('description must be between 5 and 200 character')
    .trim() ,
  body('price')
    .notEmpty()
    .withMessage('Price is required')
    .isFloat({gt : 0})
    .withMessage('Price must be a positive number') ,
  body('stock')
    .optional({checkFalsy : true})
    .isInt({min : 0})
    .withMessage('Stock must be a positive number') ,
  body('category')   
    .notEmpty()
    .withMessage('Category is required')
    .isMongoId()
    .withMessage('Invalid category ID')
] , productControllers.addProduct) ;


router.patch('/edit-product/:productId' , isauth , isAdmin , [
  body('name')
    .optional({checkFalsy : true})
    .isLength({min : 3 , max : 50})
    .withMessage('Name must be between 3 and 50 characters')
    .trim() ,
  body('description')
    .optional({checkFalsy : true}) 
    .isString()
    .withMessage('Description must be a string')
    .isLength({min : 5 , max : 200})
    .withMessage('description must be between 5 and 200 character')
    .trim() ,
  body('price')
    .optional({checkFalsy : true})
    .isFloat({gt : 0})
    .withMessage('Price must be a positive number') ,
  body('stock')
    .optional({checkFalsy : true})
    .isInt({min : 0})
    .withMessage('Stock must be a positive number') ,
  body('category')   
    .optional({checkFalsy : true})
    .isMongoId()
    .withMessage('Invalid category ID')
] , productControllers.editProduct) ; 


router.delete('/delete-product/:productId' , isauth , isAdmin , productControllers.deleteProduct) ;

router.get('/get-products' , isauth , productControllers.getProducts) ;

router.get('/get-product/:productId' , isauth , productControllers.getProduct) ;

router.get('/search-products' , isauth , productControllers.searchProducts) ;

module.exports = router ;