# INEC CBT Mock Test Platform

A lightweight, dependency-free Computer-Based Test (CBT) practice web application built with vanilla HTML, CSS, and JavaScript. Designed for INEC staff recruitment preparation across multiple timed examination sessions.

> **Disclaimer:** This platform is for practice purposes only and is **not affiliated with INEC**.

**Live Demo:** [https://ineccbtmocktest.vercel.app/](https://ineccbtmocktest.vercel.app/)

---

## Screenshot

![INEC CBT Mock Test Platform](assets/screenshot.png)

---

## Features

- **Multiple Examination Sessions:** Load and select from sessions defined in `data/questions.json`, with randomized question order (Fisher–Yates shuffle) on every attempt.
- **Countdown Timer with Urgency States:** Real-time `MM:SS` countdown that shifts to amber at 5 minutes remaining (with a non-blocking toast warning) and red under 1 minute, automatically submitting when time expires.
- **Side-by-Side Question Navigation:** Desktop 2-column layout placing the question and options alongside a scrollable 100-question grid (`answered` and `current` indicators), stacking cleanly on mobile.
- **Keyboard Shortcuts:**
  - `ArrowLeft` / `ArrowRight` — Previous / Next question
  - `1`–`4` — Select answer options
- **In-Page Submission Modal:** Non-blocking confirmation dialog showing answered and unanswered counts before final submission.
- **Results & Answer Review:** Displays percentage score, correct/wrong counts, time used, and a full color-coded answer review comparing your selected answer against the correct answer.
- **Retake or Return Home:** Retake the same session immediately or return to the main page to choose another session.

---

## Project Structure

```text
CBT-EXAM/
├── index.html          # Application markup (Welcome, Exam, Modal, Results screens)
├── css/
│   └── style.css       # Responsive styling, timer states, modal, and review cards
├── js/
│   └── app.js          # Session loading, timer, navigation, scoring, and review logic
└── data/
    └── questions.json  # Question bank organized by examination sessions
```

---

## Local Development

Because the app fetches `data/questions.json` via `fetch()`, opening `index.html` directly with `file://` may be blocked by browser CORS policies. Serve the folder with any static HTTP server:

```powershell
# Using Python
python -m http.server 8000

# Or using Node.js
npx serve .
```

Then open `http://localhost:8000` (or the port shown in your terminal).

---

## Deployment

The repository is configured for zero-config static hosting on **Vercel**:
- Connected to `Kadiya01/INEC-CBT-MOCK-TEST` (`main` branch).
- Framework Preset: **Other** (no build command or output directory required).
- Every push to `main` triggers an automatic redeployment.

---

## Author

Powered by **Jamilu Abdullahi Kadiya** ([@Kadiya01](https://github.com/Kadiya01))
