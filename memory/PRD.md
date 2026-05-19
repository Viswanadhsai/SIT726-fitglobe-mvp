# FitGlobe - Your Fitness Companion

## Overview
FitGlobe is a mobile fitness companion app built with Expo React Native. It helps users track hydration, build daily routines, manage reminders, and monitor weekly progress — all in one place.

## Features

### Screen 1 - Home Dashboard
- Personal greeting with time-based messages (Good Morning/Afternoon/Evening)
- Hydration progress ring showing daily water intake vs goal
- Today's completion summary with progress bar
- Today's routines list with icons and checkmarks
- Quick action buttons: Add Water, Add Routine
- Bottom navigation bar (Home, Hydration, Routine, Analytics, Profile)

### Screen 2 - Hydration Tracker
- Daily goal display (default 2.5L)
- Circular progress indicator with current intake
- Quick add buttons: 250ml, 500ml, 750ml, 1L, Custom
- Custom input modal for specific amounts
- Hydration history with timestamps
- Hydration insights & daily streak counter

### Screen 3 - Routine Builder
- Routine overview stats (Total, Active, Streak, Consistency)
- Tabs: My Routine, Templates, Favorites
- Create New Routine button → modal form
- Today's routine list with toggle completion
- Quick add habit section (Stretch, Meditation, Reading, Sleep)

### Screen 4 - Notifications / Reminders
- Reminder list with icons, titles, descriptions, times
- Toggle reminders on/off with green dot indicators
- Push notification scheduling via expo-notifications
- Permission handling with settings redirect
- Motivational "Stay Consistent" card

### Screen 5 - Weekly Progress / Analytics
- Weekly summary metrics (water, routines, goals, streak)
- Water intake bar chart (This Week vs Last Week)
- Routine completion overview (7-day dots)
- Most consistent habit highlight
- Motivational message & overall progress percentage

### Screen 6 - Profile
- Editable user name and email (tap to edit)
- Progress summary stats
- Settings menu (Personal Info, Notifications, Goals, Privacy, Help, About)
- Logout button

## Tech Stack
- **Frontend**: Expo SDK 54, React Native, expo-router (file-based routing)
- **Storage**: AsyncStorage (local-only, no backend database)
- **UI**: react-native-svg (progress rings/charts), @expo/vector-icons
- **Notifications**: expo-notifications (local push notifications)
- **State**: React Context (AppContext)

## Design
- Dark theme: #0B0E14 background
- Neon green accent: #39FF14
- Blue accent: #00BFFF
- Surface cards: #151A23 with #272E3F borders

## No Authentication Required
- Single user, local storage
- Name editable from Profile screen
