# Ecommerce API

A RESTful API for an **eCommerce platform** where users can **sign up, browse products, manage carts, place orders, and save delivery addresses**.
Built with **Node.js**, **Express**, and **MongoDB**.

---

## 🚀 Installation & Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/rawaneldkrory/ecommerce-api.git
   ```

2. Navigate into the project directory:

   ```bash
   cd ecommerce-api
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env` file in the root directory and add:

   ```env
   MONGODB_URI="your_mongodb_connection_string_here"
   JWT_SECRET="your_jwt_secret_here"
   PORT=8080
   ```

5. Run the server:

   ```bash
   npm start
   ```

   The API will run on: **[http://localhost:8080](http://localhost:8080)**

---

## 📌 API Endpoints

### 🔑 Authentication

* `POST /auth/signup` → Register a new user
* `POST /auth/login` → Log in user
* `PATCH /auth/change-password` → Change password
* `PUT /auth/update-user/:userId` → Update user profile
* `GET /auth/logout` → Log out user
* `DELETE /auth/delete-account/:userId` → Delete user account

---

### 🛍️ Product

* `POST /addProduct` → Add a new product
* `GET /getAllProducts` → Get all products
* `GET /getProduct/:id` → Get a single product by ID
* `PUT /updateProduct/:id` → Update product details
* `DELETE /deleteProduct/:id` → Delete a product

---

### 🗂️ Category

* `POST /addCategory` → Add new category
* `GET /getAllCategories` → Get all categories
* `GET /getCategory/:id` → Get category by ID
* `PUT /updateCategory/:id` → Update category
* `DELETE /deleteCategory/:id` → Delete category

---

### 🛒 Cart

* `POST /addToCart` → Add product to cart
* `GET /getUserCart` → Get user’s cart
* `PUT /updateCartItem/:id` → Update quantity of a cart item
* `DELETE /removeFromCart/:id` → Remove item from cart
* `DELETE /clearCart` → Clear all items from cart

---

### 📦 Order

* `POST /createOrder` → Create a new order
* `GET /getAllOrders` → Get all orders
* `GET /getOrder/:id` → Get order by ID
* `PUT /updateOrderStatus/:id` → Update order status
* `DELETE /cancelOrder/:id` → Cancel an order

---

### 🏠 Address

* `POST /addAddress` → Add new address
* `GET /getAddresses` → Get all addresses
* `PUT /updateAddress/:id` → Update address
* `DELETE /deleteAddress/:id` → Delete address

---

## ⚙️ Technologies Used

* Node.js
* Express.js
* MongoDB & Mongoose
* JWT (Authentication)
* bcrypt (Password Hashing)
* express-validator (Validation)

---

## 🧠 Key Features

* Secure authentication using **JWT**
* Password encryption using **bcrypt**
* Data validation with **express-validator**
* Organized and modular project structure

