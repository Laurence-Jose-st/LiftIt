# Login Request Documentation

## Request Lifecycle Table

| Stage | What happened in this request |
|-------|------------------------------|
| **Client (browser)** | User navigates to login page (`/login`), enters email and password credentials, and clicks the login button. The frontend constructs a POST request with JSON body containing `{ email: "user@example.com", password: "userPassword123", rememberMe: false }` and sends it to the backend API endpoint. |
| **Pre-handler step, or 'none'** | Global middleware runs: `cors()` handles Cross-Origin Resource Sharing by adding appropriate CORS headers; `express.json()` parses the request body as JSON and populates `req.body`; `express.urlencoded()` middleware is available for form-encoded requests (not used for this JSON POST request). |
| **Handler or backend** | Express matches the request to `POST /api/users/auth/login` route. The `authController.login` controller executes: validates input (email/password presence), checks JWT_SECRET configuration, queries database for user by email, verifies password hash using bcrypt, checks if account is flagged, generates JWT token with 7-day or 1-day expiration based on rememberMe preference, and constructs response with token and user data. |
| **Response (write method, path, status, and full URL)** | POST `/api/users/auth/login` Status: 200 OK Full URL: `http://localhost:3000/api/users/auth/login` Response body: `{ "success": true, "message": "Login successful.", "data": { "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...", "user": { "id": 1, "username": "username", "email": "user@example.com", "role": "user", "flagged": false, "createdAt": "2026-01-01T00:00:00.000Z" } } }` |

## Additional Details

### Request Headers
```
Content-Type: application/json
```

### Request Body
```json
{
  "email": "user@example.com",
  "password": "userPassword123",
  "rememberMe": false
}
```

### Possible Status Codes
- **200 OK**: Successful login with valid credentials
- **400 Bad Request**: Missing email or password
- **401 Unauthorized**: Invalid credentials (user not found or password mismatch)
- **403 Forbidden**: Account flagged/suspended
- **500 Internal Server Error**: Server configuration error (JWT_SECRET missing) or token generation failure

### Route Configuration
- **Backend File**: `backend/index.js` mounts routes at `/api/users`
- **Router File**: `backend/routes/index.js` mounts auth routes at `/auth`
- **Auth Routes**: `backend/routes/auth.js` defines login POST endpoint
- **Controller**: `backend/controllers/authController.js` handles login logic
- **Frontend API**: `frontend/src/services/api.ts` contains `loginUser()` function

### Token Generation
The JWT token is generated using:
- **Payload**: `{ userId, email, role, username }`
- **Expiration**: 7 days if `rememberMe: true`, 1 day if `rememberMe: false`
- **Secret**: `JWT_SECRET` environment variable
- **Algorithm**: HMAC SHA256

### Post-Login Flow
After successful login:
1. Frontend receives JWT token and user data
2. Token is stored in localStorage
3. User is redirected to dashboard or admin page based on role
4. Subsequent API requests include the token in Authorization header: `Bearer <token>`
