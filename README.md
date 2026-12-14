# MyMedi Expo App

MyMedi is a modern medication management mobile application built with React Native and Expo. It helps users organize medicine schedules, track stock levels, manage dosage routines, and receive timely reminders in a clean and intuitive experience.

## Overview

MyMedi is designed to make daily medication adherence simpler and more reliable for patients, caregivers, and healthcare-focused users. The app combines scheduling, regimen management, stock alerts, and conversational assistance into one streamlined experience.

## Key Features

- Smart regimen and medication management
- Daily schedule and reminder support
- Stock alert tracking for medications
- AI-powered chat assistance for user support
- Clean and responsive mobile UI built with Expo and NativeWind

## Tech Stack

- React Native
- Expo
- TypeScript
- Tailwind CSS via NativeWind
- REST API integration

## Project Structure

- App screens and navigation live under the app directory
- Shared UI components are organized in components/ui
- API and type definitions are maintained in src

## Backend Repository

The backend service for MyMedi is available here:
https://github.com/prahlad-lodhi-348/MY_MEDI_BACKEND

## Getting Started

1. Install dependencies
   ```bash
   npm install
   ```
2. Set the backend URL in `.env` (the default below matches this project's API route):
   ```dotenv
   EXPO_PUBLIC_API_URL=http://192.168.1.3:8000/api
   ```
   Keep the phone/emulator and backend machine on the same network, and restart Expo after changing this value.
3. Start the Expo development server
   ```bash
   npx expo start
   ```
4. Run the app on an emulator or physical device

## Author

Prahlad Lodhi

## Contact

Email: lodhiprahlad348@gmail.com