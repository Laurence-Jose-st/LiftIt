# Meals Page GET Request Documentation

## Network Request Details

### Request Information
- **Method**: `GET`
- **Path**: `/api/users/meals`
- **Status**: `200 OK` (Success) or `401 Unauthorized` (No authentication token)
- **Full Request URL**: `http://localhost:3000/api/users/meals`

### Request Headers
```
Content-Type: application/json
Authorization: Bearer <jwt_token>
```

### Response Body (Success)
```json
{
  "data": [
    {
      "id": 1,
      "meal_name": "Chicken Salad",
      "meal_type": "lunch",
      "calories": 350,
      "protein": 30,
      "carbs": 15,
      "fats": 20,
      "fiber": 5,
      "logged_at": "2026-01-01T12:00:00.000Z",
      "user_id": 1
    }
  ]
}
```

### Response Body (Error - No Auth)
```json
{
  "success": false,
  "error": "Access denied. No authentication token provided in Authorization header.",
  "code": "AUTH_TOKEN_MISSING"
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

The meal routes are mounted under the users router:

```javascript
router.use('/meals', mealRoutes);
```

**File Location**: `backend/routes/meal.js`

The meals GET endpoint is defined as:

```javascript
router.get('/', mealController.getMeals);
```

With authentication middleware applied to all meal routes:

```javascript
router.use(verifyToken, verifyRole(['REGISTERED', 'ADMIN']));
```

### Frontend API Service
**File Location**: `frontend/src/services/api.ts`

The getMeals function makes the API call:

```typescript
getMeals: async () => {
  const response = await fetch(`${API_BASE}/users/meals`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Failed to fetch meals');
  }

  console.log('API getMeals response:', data);
  return data;
},
```

Where `getAuthHeaders()` returns:

```typescript
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  const headers: { 'Content-Type': string; Authorization?: string } = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};
```

### Frontend Page Component
**File Location**: `frontend/src/pages/MealsPage.tsx`

The meals page calls the API on component mount:

```typescript
useEffect(() => {
  fetchLoggedMeals()
}, [])

const fetchLoggedMeals = async () => {
  try {
    const response = await mealService.getMeals()
    const meals = response.data || []
    console.log('Fetched meals:', meals)
    setLoggedMeals(meals)
    calculateDailyTotals(meals)
  } catch (error) {
    console.error('Error fetching meals:', error)
    // Keep empty for guests
    setLoggedMeals([])
    setDailyTotals({ ... })
  }
}
```

## Folder Structure

```
backend/
├── index.js                    # Main Express app and route mounting
├── routes/
│   ├── index.js               # User routes aggregation
│   └── meal.js                # Meal-specific routes with auth middleware
└── controllers/
    └── mealController.js      # getMeals controller implementation

frontend/src/
├── services/
│   └── api.ts                 # API service layer with getMeals function
└── pages/
    └── MealsPage.tsx          # Meals page component
```

## Authentication Flow

1. User navigates to `/meals` page
2. MealsPage component mounts
3. `useEffect` triggers `fetchLoggedMeals()`
4. Frontend calls `mealService.getMeals()`
5. Request is sent to `GET http://localhost:3000/api/users/meals`
6. Backend middleware `verifyToken` checks for JWT token in Authorization header
7. Backend middleware `verifyRole` checks if user has REGISTERED or ADMIN role
8. If authenticated, controller fetches meals from database
9. Returns meals data to frontend
10. Frontend updates state with meals and calculates daily totals

## Possible Status Codes

| Status | Scenario |
|--------|----------|
| 200 OK | Successfully fetched meals (authenticated user) |
| 401 Unauthorized | No authentication token provided or invalid token |
| 403 Forbidden | User role not authorized (not REGISTERED or ADMIN) |
| 500 Internal Server Error | Database error or server issue |

## Request Lifecycle

### Stage 1: Client (browser)
User navigates to meals page (`/meals`). The MealsPage component mounts and the `useEffect` hook triggers the `fetchLoggedMeals()` function. The frontend constructs a GET request with authentication headers (JWT token from localStorage) and sends it to the backend API endpoint.

### Stage 2: Pre-handler step
Global middleware runs: `cors()` handles Cross-Origin Resource Sharing by adding appropriate CORS headers; `express.json()` middleware is available (not used for GET requests). Then route-specific middleware runs: `verifyToken` validates the JWT token from Authorization header and checks if user exists and is not flagged; `verifyRole(['REGISTERED', 'ADMIN'])` verifies the user has the required role.

### Stage 3: Handler or backend
Express matches the request to `GET /api/users/meals` route. The `mealController.getMeals` controller executes: queries the database for meals belonging to the authenticated user (filtered by user_id from the JWT token), calculates daily totals if needed, and constructs response with meals data array.

### Stage 4: Response
GET `/api/users/meals` Status: 200 OK Full URL: `http://localhost:3000/api/users/meals` Response body: `{ "data": [...] }` containing array of meal objects with id, meal_name, meal_type, calories, protein, carbs, fats, fiber, logged_at, and user_id.

## Note on Network Tab Screenshot

The browser developer tools Network tab cannot be accessed through the available automation tools. The request details documented above are based on code analysis of the frontend API service and backend route configuration. To view the actual network request in the browser:

1. Open the application in a browser
2. Press F12 to open Developer Tools
3. Navigate to the Network tab
4. Navigate to the meals page (`/meals`)
5. Look for the GET request to `/api/users/meals`
6. Click on the request to view details including method, path, status, and URL
7. Take a screenshot showing the method (GET), path (/api/users/meals), and status (200 or 401)
