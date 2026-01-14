Wordle-Plus — AI-Powered Word Game

A full-stack Wordle-inspired game built with React and Node.js, enhanced with AI-generated hints, animations, and dark mode for a modern user experience.

Features

Wordle-style gameplay with color-coded feedback (green / yellow / gray)

AI-powered hints using Gemini API with smart fallback logic

Limited hints per game (server-enforced)

Flip & shake animations (Wordle-like UX)

Dark / Light mode with persistent preference

RESTful backend APIs

Clean game logic with in-memory state

Mono-repo structure (frontend + backend)

  ech Stack
Frontend

React

JavaScript

CSS (Animations & Dark Mode)

Fetch API

Backend

Node.js

Express.js

Gemini API (AI hints)

REST APIs

Tools

Git & GitHub

Thunder Client / Postman (API testing)


Project Structure

Wordle-Plus/
├── frontend/
│   ├── public/
│   └── src/
│       ├── App.js
│       ├── index.js
│       └── index.css
│
├── backend/
│   ├── controllers/
│   │   └── gameController.js
│   ├── routes/
│   │   └── gameRoutes.js
│   ├── services/
│   │   └── geminiService.js
│   └── server.js
│
├── .gitignore
└── README.md


 How to Play

Type letters using your keyboard

Press Enter to submit a guess

Tile colors indicate correctness:

🟩 Green → Correct letter & position

🟨 Yellow → Correct letter, wrong position

⬜ Gray → Letter not in word

Use Get Hint 🤖 (limited per game)

Toggle Dark Mode 🌙 anytime

 AI Hint System

Uses Gemini API to generate contextual hints

Backend enforces hint limits

Smart fallback hints ensure no repetition if AI fails

Hints never reveal the actual word

 Animations

Flip animation on valid guess submission

Shake animation on invalid/incomplete guesses

Implemented using CSS keyframes + React state

🌙 Dark Mode

Toggle between light & dark themes

Implemented using CSS variables

Preference stored in localStorage

Automatically restored on page refresh

Security Notes

.env files are ignored via .gitignore

API keys are never pushed to GitHub

Backend validates all game actions

