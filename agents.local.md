# Notes: Reachy Mini Daily Check-In Buddy

## Project Context
- Building a companion app for Reachy Mini that tracks daily mood.
- Environment: React + Vite + Express + Firebase + Gemini.
- SDK: Reachy Mini JS SDK (Live/Web version).

## SDK Details
- Import: `https://esm.run/@pollen-robotics/reachy-mini-sdk@v*`
- Connection: `const reachy = await ReachyMini.connect('ROBOT_IP_OR_LOCAL_URL')` (or simulation mode).
- Movement: `reachy.gotoTarget({ head: [...], antennas: [...] })`

## Tasks Progress
- [x] Initialized plan.md
- [x] Setup Firebase (Completed in us-west2)
- [x] Implemented MoodManager with Firestore
- [x] Implemented RobotController with SDK support
- [x] Implemented Gemini service with trend analysis
- [x] Created hardware-themed UI components
- [x] Completed main dashboard integration with Auth
- [x] Added Voice Output (TTS) for robot responses
