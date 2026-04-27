# Mock API Structure

This folder contains all mock data and mock API implementations for development and testing.

## Directory Structure

```
src/lib/api/mock/
├── index.ts                 # Main mock API service (entry point)
├── dashboard.mock.ts        # Mock dashboard data (stats, recent jobs, applicants)
├── company.mock.ts          # Mock company profile data
└── README.md                # This file
```

## How to Use

### Enable Mock API

Set environment variable in `.env.local`:

```bash
NEXT_PUBLIC_USE_MOCK_API=true
```

### Using in Components

```typescript
import { useApi } from '@/hooks/useApi'

export default function DashboardPage() {
  const api = useApi()

  useEffect(() => {
    // This will use mock API when NEXT_PUBLIC_USE_MOCK_API=true
    // Otherwise, it will use real API
    api.dashboard.getStats().then(stats => {
      console.log(stats)
    })
  }, [])
}
```

## Adding New Mock Data

### Step 1: Create Mock Data File

Create new file in `src/lib/api/mock/`: `src/lib/api/mock/feature.mock.ts`

```typescript
import type { YourType } from '@/lib/types/your-type'

export const mockYourData: YourType = {
  id: '1',
  name: 'Sample Data',
  // ... other properties
}
```

### Step 2: Add to Mock API Index

Update `src/lib/api/mock/index.ts`:

```typescript
import { mockYourData } from './feature.mock'

export const mockApi = {
  // ... existing APIs
  feature: {
    getYourData: async () => {
      return new Promise((resolve) => {
        setTimeout(() => resolve(mockYourData), 500)
      })
    },
  },
}
```

### Step 3: Update useApi Hook

Update `src/hooks/useApi.ts` to expose the new API:

```typescript
export const useYourFeatureApi = () => {
  const api = useApi()
  return {
    getYourData: () => api.feature.getYourData(),
  }
}
```

## Switching to Real API

When backend is ready:

1. Remove `NEXT_PUBLIC_USE_MOCK_API=true` from `.env.local`
2. Ensure real API endpoints exist in `src/lib/api/`
3. No code changes needed - the `useApi()` hook automatically switches!

## Benefits

✅ **Independent Development** - Frontend can work without backend
✅ **Easy Testing** - Consistent mock data across tests
✅ **Simple Switching** - One environment variable to toggle
✅ **Type-Safe** - Full TypeScript support
✅ **No Code Duplication** - Single source of truth for data structure

## Current Mock APIs

- `mockApi.dashboard.getStats()` - Dashboard statistics
- `mockApi.company.getMyCompany()` - Company profile
- `mockApi.company.updateCompany(data)` - Update company profile

## Future Additions

Add these when needed:
- Jobs API
- Applicants API
- Notifications API
- Settings API
