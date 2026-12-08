# Login Request Lifecycle Documentation

## Network Request Details

| Property | Value |
|----------|-------|
| **Method** | POST |
| **Path** | `/api/users/auth/login` |
| **Status** | 200 (Success) |
| **Full Request URL** | `http://localhost:3000/api/users/auth/login` |

## Request Lifecycle Stages

### Stage 1: Pre-Handler (Global Middleware)
**Middleware Applied**: `cors()`, `express.json()`, `express.urlencoded()`

**What Happened**:
- **CORS Middleware**: The `cors()` middleware runs first to handle Cross-Origin Resource Sharing. It checks the request headers (Origin, Access-Control-Request-Method, etc.) and adds appropriate CORS headers to the response. This allows the frontend (running on a different port) to make requests to the backend.

- **JSON Parser Middleware**: The `express.json()` middleware parses the incoming request body as JSON. It reads the request body containing:
  ```json
  {
    "email": "user@example.com",
    "password": "userPassword123",
    "rememberMe": false
  }
  ```
  and populates `req.body` with the parsed JavaScript object.

- **URL-Encoded Parser Middleware**: The `express.urlencoded({ extended: true })` middleware parses URL-encoded request bodies. Although not used for this POST request (which sends JSON), it's available for form-encoded requests.

### Stage 2: Route Matching
**Route Definition**: `router.post('/login', authController.login)` in `backend/routes/auth.js`

**What Happened**:
- Express matches the incoming request path `/api/users/auth/login` against the registered routes
- The route is mounted at `/api/users` in `backend/index.js`
- The auth router is mounted at `/auth` in `backend/routes/index.js`
- The login endpoint is defined as a POST handler at `/login`
- Express determines that this request should be handled by `authController.login`

### Stage 3: Controller Execution
**Controller**: `authController.login` in `backend/controllers/authController.js`

**What Happened**:
1. **Input Validation**: The controller extracts `email`, `password`, and `rememberMe` from `req.body` and validates that email and password are present. If missing, returns 400 status with error.

2. **Configuration Check**: Verifies that `JWT_SECRET` environment variable is configured. If not, returns 500 status with server configuration error.

3. **User Lookup**: Queries the database using Prisma to find a user with the provided email (case-insensitive, trimmed):
   ```javascript
   const user = await prisma.users.findUnique({
     where: { email: email.toLowerCase().trim() }
   });
   ```
   If user not found, returns 401 status with invalid credentials error.

4. **Password Verification**: Uses bcrypt to compare the provided password with the stored password hash:
   ```javascript
   const isMatch = await bcrypt.compare(password, user.password_hash);
   ```
   If passwords don't match, returns 401 status with invalid credentials error.

5. **Account Status Check**: Checks if the user account is flagged/suspended. If flagged, returns 403 status with account suspended error.

6. **Token Generation**: Calls `generateToken(user, rememberMe)` from `backend/middleware/auth.js` to create a JWT token:
   - Creates payload with userId, email, role, and username
   - Sets expiration based on `rememberMe` (7 days if true, 1 day if false)
   - Signs token with JWT_SECRET using HMAC SHA256

7. **Response Construction**: Builds the response with token and user data:
   - If user is admin, includes `redirectTo: '/admin'` in response
   - Returns 200 status with success message, token, and user object

### Stage 4: Response Sending
**Status Code**: 200 OK

**Response Body**:
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "username",
      "email": "user@example.com",
      "role": "user",
      "flagged": false,
      "createdAt": "2026-01-01T00:00:00.000Z"
    }
  }
}
```

**What Happened**:
- Express sends the HTTP response with status code 200
- The response body is serialized as JSON
- CORS headers are automatically added by the cors middleware
- The response is sent back to the frontend

### Stage 5: Error Handling (Post-Handler)
**Middleware**: `errorHandler` in `backend/middleware/errorHandler.js`

**What Happened**:
- If any error occurred during the request processing, the error handler middleware would catch it
- For successful requests (status 200), this middleware is not triggered
- The error handler would log the error and send an appropriate error response to the client

## Status Codes

| Status | Scenario |
|--------|----------|
| 200 | Successful login - credentials valid, account active |
| 400 | Missing email or password in request body |
| 401 | Invalid credentials (user not found or password mismatch) |
| 403 | Account flagged/suspended |
| 500 | Server configuration error (JWT_SECRET missing) or token generation failure |

## Note on Network Tab Screenshot

The browser developer tools Network tab cannot be accessed through the available automation tools. The request lifecycle documented above is based on code analysis of the backend middleware, routes, and controller implementation. To view the actual network request in the browser:

1. Open the application in a browser
2. Press F12 to open Developer Tools
3. Navigate to the Network tab
4. Fill in login credentials and submit the form
5. Look for the POST request to `/api/users/auth/login`
6. Click on the request to view:
   - Method, Path, Status, and URL in the request list
   - Request headers and payload in the Headers tab
   - Response body in the Response tab
   - Timing information in the Timing tab
