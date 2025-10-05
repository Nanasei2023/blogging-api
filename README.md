Blogging API Documentation
Base URL
http://localhost:3000/api
Authentication

Endpoints requiring authentication need a JWT token in the Authorization header: Bearer <token>.
Obtain a token via POST /api/users/login.

Error Responses

400: Bad Request (e.g., missing fields, invalid state).
401: Unauthorized (e.g., missing or invalid token).
403: Forbidden (e.g., not blog author, blog not published).
404: Not Found (e.g., blog or user not found).
500: Server Error (e.g., database issues).

Endpoints
1. Sign Up User

Method: POST
URL: /users/signup
Body: { "first_name": "string", "last_name": "string", "email": "string", "password": "string" }
Response: 201, { message: "User created successfully", user: { _id, first_name, last_name, email } }
Errors: 400 (email taken, invalid data).

2. Login User

Method: POST
URL: /users/login
Body: { "email": "string", "password": "string" }
Response: 200, { token: "string" }
Errors: 401 (invalid credentials).

3. Create Blog

Method: POST
URL: /blogs
Headers: Authorization: Bearer <token>
Body: { "title": "string", "description": "string", "tags": ["string"], "body": "string" }
Response: 201, { message: "Blog created successfully", blog: { _id, title, description, author, state, read_count, reading_time, tags, body, timestamp } }
Errors: 400 (missing title/body, title not unique), 401.

4. Get Published Blogs

Method: GET
URL: /blogs?page=<number>&limit=<number>&author=<string>&title=<string>&tags=<string>&order_by=<field>
Query Params:
page: Page number (default: 1)
limit: Blogs per page (default: 20)
author: Filter by author name or email
title: Filter by title
tags: Comma-separated tags
order_by: Sort by read_count, reading_time, or timestamp (e.g., order_by=timestamp,-read_count)


Response: 200, { total: number, page: number, limit: number, blogs: [{ _id, title, description, author, state, read_count, reading_time, tags, body, timestamp }] }

5. Get Single Blog

Method: GET
URL: /blogs/:id
Response: 200, { _id, title, description, author, state, read_count, reading_time, tags, body, timestamp }
Notes: Increments read_count for published blogs.
Errors: 403 (not published), 404 (not found).

6. Update Blog State

Method: PATCH
URL: /blogs/:id/state
Headers: Authorization: Bearer <token>
Body: { "state": "draft|published" }
Response: 200, { message: "Blog state updated", blog: { _id, title, description, author, state, read_count, reading_time, tags, body, timestamp } }
Errors: 400 (invalid state), 403 (not author), 404.

7. Update Blog

Method: PUT
URL: /blogs/:id
Headers: Authorization: Bearer <token>
Body: { "title": "string", "description": "string", "tags": ["string"], "body": "string" }
Response: 200, { message: "Blog updated successfully", blog: { _id, title, description, author, state, read_count, reading_time, tags, body, timestamp } }
Errors: 400 (title not unique), 403 (not author), 404.

8. Delete Blog

Method: DELETE
URL: /blogs/:id
Headers: Authorization: Bearer <token>
Response: 200, { message: "Blog deleted successfully" }
Errors: 403 (not author), 404.

9. Get My Blogs

Method: GET
URL: /blogs/my-blogs?page=<number>&limit=<number>&state=<draft|published>
Headers: Authorization: Bearer <token>
Query Params:
page: Page number (default: 1)
limit: Blogs per page (default: 20)
state: Filter by draft or published


Response: 200, { total: number, page: number, limit: number, blogs: [{ _id, title, description, author, state, read_count, reading_time, tags, body, timestamp }] }
Errors: 401.
