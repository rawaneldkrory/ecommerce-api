const express = require('express') ;
const isauth = require('../middleware/isauth');
const {body , param} = require('express-validator') ;

const cartControllers = require('../controllers/cart') ;
const isadmin = require('../middleware/isadmin');

const router = express.Router() ;

router.post('/add-to-cart/:productId' , isauth , [
  param('productId')
    .isMongoId().withMessage('Invalid product ID') 
] , cartControllers.addToCart) ;

router.patch('/increase-quantity/:productId' , isauth , cartControllers.increaseQuantity) ;

router.patch('/decrease-quantity/:productId' , isauth , cartControllers.decreaseQuantity) ;

router.delete('/delete-cart-product/:productId' , isauth , cartControllers.deleteProduct) ;

router.delete('/clear-cart' , isauth , cartControllers.clearCart) ;

router.get('/get-cart' , isauth , cartControllers.getCart) ;

router.get('/get-user-cart/:userId' , isauth , isadmin , cartControllers.getUserCart) ;

module.exports = router ;