# Dashboard Page Documentation

## Address-Bar URL
The dashboard page is accessible at the following URLs:
- `http://localhost:5174/` (root route - no authentication required)
- `http://localhost:5174/home` (home route - no authentication required)
- `http://localhost:5174/dashboard` (dashboard route - requires authentication via UserRoute)

## File and Route Mapping

### Route Configuration
Location: `frontend/src/App.tsx`

The dashboard is mapped through three routes in the React Router configuration:

```typescript
// Root route - public access
<Route path="/" element={
  <MainLayout showNav={false}>
    <Dashboard />
  </MainLayout>
} />

// Home route - public access
<Route path="/home" element={
  <MainLayout showNav={false}>
    <Dashboard />
  </MainLayout>
} />

// Dashboard route - protected (requires authentication)
<Route path="/dashboard" element={
  <UserRoute>
    <MainLayout showNav={false}>
      <Dashboard />
    </MainLayout>
  </UserRoute>
} />
```

### Component File
**File Location:** `frontend/src/pages/Dashboard.tsx`

This is the main dashboard component that renders the user's fitness dashboard with:
- Welcome message with user's username
- Daily performance metrics
- Nutrition summary
- Target progress tracking
- Quick access to workout and meals pages

### Related Components
- `frontend/src/components/Navigation.tsx` - Navigation bar (not shown on dashboard due to `showNav={false}`)
- `frontend/src/components/Footer.tsx` - Footer component
- `frontend/src/components/UserRoute.tsx` - Authentication wrapper for protected routes
- `frontend/src/contexts/AuthContext.tsx` - Authentication context provider

### Folder Structure
```
frontend/src/
├── pages/
│   └── Dashboard.tsx          # Main dashboard component
├── components/
│   ├── Navigation.tsx         # Navigation component
│   ├── Footer.tsx             # Footer component
│   └── UserRoute.tsx          # Route protection wrapper
├── contexts/
│   └── AuthContext.tsx        # Authentication context
└── App.tsx                    # Route configuration
```

## Page Screenshot

![Dashboard Page](dashboard-screenshot.png)

*The dashboard page displays user performance metrics, nutrition data, and progress tracking in a dark-themed interface.*

## Key Features
- User greeting with personalized welcome message
- Daily performance charts and statistics
- Nutrition summary with macro breakdown
- Target progress indicators
- Quick navigation to workout and meals pages
- Responsive design with dark theme
