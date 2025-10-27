const express = require('express') ;

const router = express.Router() ;

const isauth = require('../middleware/isauth') ;
const isAdmin = require('../middleware/isadmin') ;

const {body} = require('express-validator') ;

const categoryControllers = require('../controllers/category') ;

router.post('/add-category' , isauth , isAdmin , [
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .isString()
    .withMessage('Category name must be a string')
    .isLength({min : 3 , max : 50})
    .withMessage('Category name must be between 3 and 50 characters')
    .trim() ,

  body('description')
    .optional({checkFalsy : true})
    .isString()
    .withMessage('Category description must be a string')
    .isLength({min : 3 , max : 200})
    .withMessage('Category description must be between 3 and 200 characters')
    .trim()
] , categoryControllers.addCategory) ;

router.patch('/edit-category/:categoryId' , isauth , isAdmin , [
  body('name')
    .optional({checkFalsy : true})
    .notEmpty()
    .withMessage('Name is required')
    .isString()
    .withMessage('Category name must be a string')
    .isLength({min : 3 , max : 50})
    .withMessage('Category name must be between 3 and 50 characters')
    .trim() ,

  body('description')
    .optional({checkFalsy : true})
    .isString()
    .withMessage('Category description must be a string')
    .isLength({min : 3 , max : 200})
    .withMessage('Category description must be between 3 and 200 characters')
    .trim()
] , categoryControllers.editCategory) ;

router.delete('/delete-category/:categoryId' , isauth , isAdmin ,categoryControllers.deleteCategory) ;

router.get('/get-category/:categoryId' , isauth , categoryControllers.getCategory) ;

router.get('/get-categories' , isauth  , categoryControllers.getCategories) ;

module.exports = router ;