# Tower of Hanoi - Full Stack Web Edition

A production-ready, highly polished web implementation of the classic Tower of Hanoi puzzle. Built with a Python Flask backend for API interactions and a modern HTML/CSS/JS frontend featuring glassmorphism, CSS3 animations, and an asynchronous AI Auto-Solver.

## Architecture
* **Backend:** Python, Flask (RESTful API, JSON file storage)
* **Frontend:** HTML5, CSS3, ES6 JavaScript
* **Paradigm:** Click-to-Move state machine, DOM rendering, Async Generators (AI)

## Installation & Execution
1. Install dependencies:
   `pip install -r requirements.txt`
2. Run the application:
   `python app.py`
3. Open your browser and navigate to:
   `http://127.0.0.1:5000`

## Features
* **Dynamic Difficulties:** Seamlessly switch between 3 to 10 disks.
* **Smart Physics Engine:** Disks smoothly translate across the screen using calculated CSS Bezier curves.
* **AI Auto-Solver:** Uses ES6 Generators to recursively solve the puzzle and visualize it at configurable speeds without freezing the main UI thread.
* **Flask Score API:** Automatically logs completion metrics (moves, efficiency, time) to a backend JSON store via Fetch API.