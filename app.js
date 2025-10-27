const express = require('express') ;
const mongoose = require('mongoose') ;
const bodyParser = require('body-parser') ;
const multer = require('multer') ;
const path = require('path') ;

const authRoutes = require('./routes/auth') ;
const addressRoutes = require('./routes/address') ;
const categoryRoutes = require('./routes/category') ;
const productRoutes = require('./routes/product') ;
const cartoutes = require('./routes/cart') ;
const orderRoutes = require('./routes/order') ;

const app = express() ;

app.use((req , res , next ) => {
  res.setHeader('Access-Control-Allow-Origin' , '*') ;
  res.setHeader('Access-Control-Allow-Methods' , 'POST, GET ,PUT ,PATCH ,DELETE ,OPTIONS') ;
  res.setHeader('Access-Control-Allow-Headers' , 'Content-Type, Authorization') ;
  next() ;
});

const fileStorage = multer.diskStorage({
  destination : (req , file , cb ) => {
    cb(null ,'images') ;
  } ,
  filename : (req , file , cb) => {
    cb(null , new Date().toISOString().replace(/:/g , '-') + '-' + file.originalname) ;
  }
});

const fileFilter = (req , file , cb) => {
  if (
    file.mimetype === 'image/png' ||
    file.mimetype === 'image/jpg' || 
    file.mimetype === 'image/jpeg'
  ){
    cb(null , true) ;
  }else{
    cb(null , false)
  }
} ;

app.use(bodyParser.json()) ;
app.use(multer({storage : fileStorage , fileFilter : fileFilter}).array('images' , 10)) ;

app.use('/images' , express.static(path.join(__dirname , 'images'))) ;

app.use('/auth' , authRoutes ) ;
app.use(addressRoutes) ;
app.use(categoryRoutes) ;
app.use(productRoutes) ;
app.use(cartoutes) ;
app.use(orderRoutes) ;

app.use((error , req , res , next ) => {
  console.log(error) ;
  const status = error.statusCode || 500 ;
  const data = error.data ;
  const message = error.message ;
  res.status(status).json({message : message , data : data})
});

mongoose.connect(process.env.MONGODB_URI)
 .then(result => {
  app.listen(process.env.Port||8080) ;
 }).catch(err => {
  console.log(err) ;
 });