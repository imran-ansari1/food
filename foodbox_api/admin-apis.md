# List of all the ADMIN Operations API's

## User Management

1. **GET**    : http://localhost:4000/users/allusers   
   Returns a paginated list of all users (except those with isactive = 0).
2. **GET**    : http://localhost:4000/users/restaurants   
   Returns a list of all users with usertype 'restaurant'.
3. **POST**   : http://localhost:4000/users/adduser   
   Adds a new user to the system.
4. **DELETE** : http://localhost:4000/users/removeuser/:userid   
   Sets isactive = 0 for the specified user (soft delete).
5. **PUT**    : http://localhost:4000/users/deactivateuser/:userid   
   Deactivates a user (sets isactive = 2). If the user is a restaurant-type, also deactivates the associated restaurant (sets restaurant.isactive = 0).
6. **PUT**    : http://localhost:4000/users/activateuser/:id   
   Activates a user (sets isactive = 1). If the user is a restaurant-type, also activates the associated restaurant (sets restaurant.isactive = 1).

---

## Order Management

1. **GET** : http://localhost:4000/orders/allOrders   
   Returns a list of all orders with user details.
2. **GET** : http://localhost:4000/orders/paginated-admin-orders   
   Returns a paginated list of all orders for admin view, including user details.

---

## Testimonials Management (Admin Only)

1. **POST** : http://localhost:4000/testimonials/add   
   Add a new testimonial (admin only).
2. **PUT** : http://localhost:4000/testimonials/update/:testimonial_Id   
   Update a testimonial (admin only).

---

## Team Management (Admin Only)

1. **POST** : http://localhost:4000/ourteam/addteammate   
   Add a new teammate (admin only).
2. **PUT** : http://localhost:4000/ourteam/updateteammate/:id   
   Update a teammate (admin only).
3. **PUT** : http://localhost:4000/ourteam/removeteammate/:id   
   Remove a teammate (admin only).

---

## Feedback Management (Admin Only)

1. **GET** : http://localhost:4000/feedback/getfeedbacks   
   Get all feedbacks (admin only).

---

Add more admin operations here as you implement .
