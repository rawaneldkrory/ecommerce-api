const express = require('express') ;

const router = express.Router() ;

const orderControllers = require('../controllers/order') ;

const {body , param} = require('express-validator') ;

const isauth = require('../middleware/isauth') ;

const isadmin = require('../middleware/isadmin') ;

router.post('/place-order/:cartId' , isauth , orderControllers.placeOrder) ;

router.delete('/delete-order/:orderId' , isauth , orderControllers.deleteOrder) ;

router.get('/get-order-details/:orderId' , isauth , orderControllers.getOrderDetails) ;

router.get('/get-orders' , isauth , orderControllers.getOrders) ;

router.get('/get-users-orders' , isauth , isadmin , orderControllers.getUsersOrders) ;

router.get('/get-user-order-details/:orderId' , isauth , isadmin , orderControllers.getUserOrderDetails) ;

router.patch('/update-order-status/:orderId' , isauth , isadmin , orderControllers.updateOrderStatus) ;

module.exports = router ;

