# Exercise Swap

Pick a planned exercise and the issues you're dealing with; get the 5 best joint-friendlier
alternatives that train the same muscles, plus simple rehab/mobility drills.

Not medical advice.

## Run locally

    npm install
    npm run dev

Then open http://localhost:3000 on your computer (or your computer's local IP on your phone, same Wi-Fi).

## Files

- `data/exercises.js` – 45 exercises (muscles + 0–5 joint stress scores), issues, drills
- `lib/recommend.js` – rating colors, muscle-match and ranking logic
- `app/page.js` – the UI
