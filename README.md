# FaceLog - Group Photo Attendance

FaceLog is an attendance system that detects and recognizes faces from a group photo and stores attendance records.  
It includes:

- **Flask backend** for student management, recognition, and attendance history APIs
- **React + Vite frontend** for student registration, attendance scanning, and history view
- **YOLO + DeepFace pipeline** for person detection and face recognition

The deployed frontend connects to the Hugging Face backend at
`https://arulventhangm-attendance-backend.hf.space` by default. For another backend,
set `VITE_API_URL` in the frontend deployment environment and rebuild the frontend.

## Project Structure

```text
.
├── backend.py              # Flask API server
├── attendance_tracker.py   # Face loading + attendance processing logic
├── requirements.txt        # Python dependencies
├── students.csv            # Registered students metadata
├── attendance.csv          # Saved attendance records
├── registered_faces/       # Stored reference images
└── attendance-ui/          # React frontend
```

## Prerequisites

- Python 3.10+ (recommended)
- Node.js 18+ and npm

## Backend Setup (Flask)

1. Create and activate a virtual environment:

   ```bash
   python -m venv .venv
   source .venv/bin/activate
   ```

2. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

3. Start the backend:

   ```bash
   python backend.py
   ```

By default, the API runs at: `http://localhost:5000`

## Frontend Setup (React)

1. Install dependencies:

   ```bash
   cd attendance-ui
   npm ci
   ```

2. Run development server:

   ```bash
   npm run dev
   ```

The app typically runs at: `http://localhost:5173`

## Frontend Scripts

From `attendance-ui/`:

- `npm run dev` - start Vite dev server
- `npm run build` - build production assets
- `npm run lint` - run ESLint checks
- `npm run preview` - preview production build locally

## API Overview

Main endpoints from `backend.py`:

- `GET /api/health` - report API and local storage availability
- `GET /api/students` - list students
- `POST /api/students` - add student with image
- `DELETE /api/students/<student_id>` - remove student
- `POST /api/recognize` - process uploaded group photo
- `POST /api/attendance/save` - persist attendance records
- `GET /api/history` - fetch attendance history

## Notes

- `students.csv`, `attendance.csv`, `registered_faces/`, and `output/` are used for local data storage.
- On startup, the backend preloads `yolov8n.pt`.
