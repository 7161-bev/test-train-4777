# Workout Trainer - User Context

## Application Purpose
This is a workout training application that allows users to:
- Load workout JSON data
- Track exercise progress with checkboxes, difficulty ratings, notes, and audio recordings
- Save state locally for personal use
- Export workout results to JSON
- Send results to external APIs

## LocalStorage Usage Exception
**This application is explicitly allowed to use localStorage for workout data persistence.**

The user requirements specify:
- "State Persistence: Save state to localStorage (exclude binary data like blobs/objectURLs)"
- Workout data is personal, local training information (similar to theme preferences)
- No sensitive user credentials or backend-synced data is stored
- Audio recordings are excluded from localStorage (only metadata with blobUrls removed)
- History is limited to last 20 workouts to prevent storage bloat

This is an acceptable use case for browser storage as:
1. It's user-generated, personal workout tracking data
2. No authentication/backend required for core functionality
3. Similar to theme/UI preferences in nature (personal, non-sensitive, local)
4. Data can be exported and backed up by the user at any time

## Storage Service Implementation
The storage service (`src/services/storage.service.ts`) properly:
- Excludes binary data (blobUrls) before saving
- Warns if state exceeds 5MB
- Limits history to 20 most recent workouts
- Provides export functionality for user backups
