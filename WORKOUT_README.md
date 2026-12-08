# Workout Page Documentation

## Address-Bar URL
The workout page is accessible at:
- `http://localhost:5174/workout` (requires authentication via UserRoute)

## File and Route Mapping

### Route Configuration
Location: `frontend/src/App.tsx`

The workout page is mapped through a protected route in the React Router configuration:

```typescript
<Route path="/workout" element={
  <UserRoute>
    <MainLayout showNav={false}>
      <WorkoutPage />
    </MainLayout>
  </UserRoute>
} />
```

### Component File
**File Location:** `frontend/src/pages/WorkoutPage.tsx`

This is the main workout page component that provides comprehensive workout tracking functionality with:
- **Session Tab**: Log new workout sessions with exercises, sets, weight, and reps
- **History Tab**: View completed workout sessions with details
- **Progression Tab**: Track progressive overload and performance improvements over time

### Key Features
- Exercise search from a comprehensive database
- Multi-select exercises to add to sessions
- Custom exercise creation
- Set tracking with weight, reps, and warmup marking
- Timer or manual duration tracking
- Weight unit toggle (lbs/kg)
- Session notes
- Copy previous sessions
- Movement demo GIFs for exercises
- Progressive overload tracking and suggestions
- Auto-fill with previous workout data
- Validation for inputs

### Related Components
- `frontend/src/components/Navigation.tsx` - Navigation bar (displayed on workout page)
- `frontend/src/components/Footer.tsx` - Footer component
- `frontend/src/components/UserRoute.tsx` - Authentication wrapper for protected routes
- `frontend/src/components/WorkoutCharts.tsx` - Charts for workout visualization
- `frontend/src/contexts/AuthContext.tsx` - Authentication context provider
- `frontend/src/services/api.ts` - API service for workout operations

### Folder Structure
```
frontend/src/
├── pages/
│   └── WorkoutPage.tsx         # Main workout page component
├── components/
│   ├── Navigation.tsx          # Navigation component
│   ├── Footer.tsx              # Footer component
│   ├── UserRoute.tsx           # Route protection wrapper
│   └── WorkoutCharts.tsx       # Workout visualization charts
├── contexts/
│   └── AuthContext.tsx         # Authentication context
├── services/
│   └── api.ts                  # API service layer
└── App.tsx                     # Route configuration
```

### Data Models
The workout page uses several TypeScript interfaces:

```typescript
interface Exercise {
  id: string
  name: string
  body_part: string
  target: string
  equipment: string
  gif_url?: string
}

interface WorkoutSet {
  id: string
  setNumber: number
  weight: number
  reps: number
  isWarmup: boolean
  completed: boolean
}

interface SessionExercise {
  exerciseId: string
  exerciseName: string
  bodyPart: string
  target: string
  equipment: string
  gif_url?: string
  notes?: string
  isCustom?: boolean
  sets: WorkoutSet[]
}

interface CompletedSession {
  id: string
  name: string
  start_time: string
  end_time: string
  duration_seconds: number
  notes: string
  session_exercises: any[]
}
```

## Page Screenshot

![Workout Page](workout-screenshot.png)

*The workout page displays the session logging interface with exercise search, set tracking, and session management options. In guest mode, users can view history but must login to log workouts.*

## API Endpoints Used
The workout page communicates with the backend through the following API services (defined in `api.ts`):
- `workoutService.searchExercises(query)` - Search exercises from database
- `workoutService.getWorkouts()` - Fetch workout history
- `workoutService.getCompletedSessions()` - Fetch completed workout sessions
- `workoutService.getProgressiveOverload(exerciseName)` - Get progressive overload data
- `workoutService.saveSession(payload)` - Save a completed workout session

## Authentication
The workout page is protected by the `UserRoute` component, which:
- Checks if user is authenticated via AuthContext
- Redirects to login page if not authenticated
- Allows guest users to view history but not log workouts
- Shows a guest mode alert with login prompt

## User Flow
1. User navigates to `/workout`
2. If not authenticated, redirected to login or shown guest mode
3. Authenticated users can:
   - Search and select exercises
   - Add exercises to session with sets
   - Track workout duration (timer or manual)
   - Complete and save session
   - View workout history
   - Track progression over time
