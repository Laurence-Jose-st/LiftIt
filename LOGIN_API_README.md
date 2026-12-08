# Login API Request Documentation

## Network Request Details

### Request Information
- **Method**: `POST`
- **Path**: `/api/users/auth/login`
- **Full Request URL**: `http://localhost:3000/api/users/auth/login`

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

### Response Body (Success)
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

### Response Body (Error)
```json
{
  "error": "Invalid credentials"
}
```

## Route Mapping

### Backend Route Configuration
**File Location**: `backend/index.js`

The API routes are mounted in the Express application:

```javascript
app.use('/api/users', routes);
```

**File Location**: `backend/routes/index.js`

The auth routes are mounted under the users router:

```javascript
router.use('/auth', authRoutes);
```

**File Location**: `backend/routes/auth.js`

The login endpoint is defined as:

```javascript
router.post('/login', authController.login);
```

### Frontend API Service
**File Location**: `frontend/src/services/api.ts`

The login function makes the API call:

```typescript
export const loginUser = async (credentials: { email: string; password: string; rememberMe?: boolean }): Promise<AuthResponse> => {
  const response = await fetch(`${API_BASE}/users/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Failed to login');
  }

  return data;
};
```

Where `API_BASE` is defined as:
```typescript
const API_BASE = import.meta.env.VITE_API_URL || (window.location.hostname === 'localhost' ? 'http://localhost:3000/api' : 'https://my-working-backend.vercel.app/api');
```

### Backend Controller
**File Location**: `backend/controllers/authController.js`

The login controller handles the authentication logic:

```javascript
async login(req, res) {
  try {
    const { email, password, rememberMe } = req.body;

    // Validation and authentication logic
    // ...
    // JWT token generation
    // ...
    // Response with token and user data
  } catch (error) {
    // Error handling
  }
}
```

## Folder Structure

```
backend/
├── index.js                    # Main Express app and route mounting
├── routes/
│   ├── index.js               # User routes aggregation
│   └── auth.js                # Auth-specific routes
└── controllers/
    └── authController.js      # Login controller implementation

frontend/src/
├── services/
│   └── api.ts                 # API service layer with loginUser function
└── pages/
    └── LoginPage.tsx          # Login page component
```

## Authentication Flow

1. User enters email and password on the login page (`/login`)
2. Frontend calls `loginUser()` from `api.ts`
3. Request is sent to `POST http://localhost:3000/api/users/auth/login`
4. Backend validates credentials against database
5. If valid, generates JWT token
6. Returns token and user data to frontend
7. Frontend stores token in localStorage
8. Subsequent requests include the token in Authorization header

## Note on Network Tab Screenshot

The browser developer tools Network tab cannot be accessed through the available automation tools. The request details documented above are based on code analysis of the frontend API service and backend route configuration. To view the actual network request in the browser:

1. Open the application in a browser
2. Press F12 to open Developer Tools
3. Navigate to the Network tab
4. Fill in login credentials and submit the form
5. Look for the request to `/api/users/auth/login`
6. Click on the request to view details including method, path, URL, headers, and payload
