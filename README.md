# TaskFlow - Smart Task & Project Manager

TaskFlow is a modern, lightweight task and project management application inspired by enterprise tools. It helps users organize their workflow, track progress, and leverage AI to estimate task effort and suggest due dates.

Live URL - https://task-flow-1-qxqi.onrender.com/
## Features

* Secure Authentication: JWT-based user registration and login with encrypted passwords.
* Board Management: Create, rename, delete, and organize project boards.
* Drag and Drop Kanban: Fluid and intuitive drag-and-drop interface for moving tasks between 'To Do', 'In Progress', and 'Done' columns.
* Smart AI Assist: One-click AI integration that reads your task title and auto-generates the description, estimated effort, due date, and priority using Google's Gemini AI.
* Dashboard Analytics: Visual breakdowns (Pie and Bar charts) of tasks by status and priority, plus activity logs.
* Search and Filtering: Real-time debounced search and priority/due-date sorting.
* Enterprise-Grade UI/UX: Built with Tailwind CSS featuring a clean aesthetic, dark mode support, and interactive UI feedback.

---

## Tech Stack

### Frontend
* React.js (v18+) + React Router for SPA routing
* Tailwind CSS for responsive, utility-first styling
* @tanstack/react-query for efficient server-state management and caching
* @hello-pangea/dnd for robust drag-and-drop interactions
* Recharts for dashboard analytics charts
* Axios for HTTP requests

### Backend
* Node.js & Express.js for RESTful API architecture
* MongoDB & Mongoose for NoSQL data modeling
* JSON Web Tokens (JWT) & bcryptjs for secure authentication
* Google Generative AI SDK for backend LLM integration

---

## AI Integration (Gemini 2.5 Flash Lite)

This project integrates the Google Gemini API (gemini-2.5-flash-lite) as its lightweight AI assist.

Why Gemini 2.5 Flash Lite?
* Speed: It provides near-instant form auto-fills.
* Generous Free Tier: Perfect for a take-home assignment without hitting strict limits.
* Reliability: Excellent JSON-mode support to reliably return structured data (Effort, Date, Description, Priority) without hallucinating markdown.

How it works:
The frontend sends a request to the protected `/api/ai/suggest` backend route. The backend securely uses the `GEMINI_API_KEY` (never exposed to the browser) to construct a strict prompt, parses the generated JSON, and returns the structured data to the frontend to pre-fill the modal.

---

## Setup Guide (From Basic to Advanced)

Follow these detailed step-by-step instructions to run the project locally on your machine using VS Code.

### 1. Prerequisites
Before starting, ensure you have the following installed on your computer:
1. Node.js (Version 16 or higher). Download it from https://nodejs.org/
2. Visual Studio Code (VS Code). Download from https://code.visualstudio.com/
3. Git. Download from https://git-scm.com/

### 2. Getting Your API Keys and Database URI

To run this application, you need a MongoDB database and a Google Gemini API key. Both offer free tiers.

#### How to get a MongoDB Atlas URI:
1. Go to https://www.mongodb.com/atlas/database and create a free account.
2. Once logged in, click "Build a Database" and select the "M0 Free" cluster. Click "Create".
3. Under "Security Quickstart", create a database user by providing a Username and Password. (Save this password, you will need it).
4. Under "Network Access", choose "My Local Environment" and click "Add My Current IP Address" (or allow all IPs using `0.0.0.0/0` for testing).
5. Click "Finish and Close", then "Go to Databases".
6. Next to your cluster, click "Connect", choose "Drivers", and copy the connection string provided.
7. The string will look like `mongodb+srv://<username>:<password>@cluster0...mongodb.net/?retryWrites=true&w=majority`. Replace `<username>` and `<password>` with the credentials you created in step 3.

#### How to get a Gemini AI API Key:
1. Go to Google AI Studio at https://aistudio.google.com/ and sign in with your Google account.
2. On the left sidebar, click on "Get API Key".
3. Click "Create API Key in new project".
4. Copy the generated API key. Keep it secret.

### 3. Cloning and Opening the Project
1. Open your terminal (or Command Prompt).
2. Clone the repository (replace with your actual repository URL):
   ```bash
   git clone <YOUR_GITHUB_REPO_URL>
   ```
3. Open the project in VS Code:
   ```bash
   cd taskflow
   code .
   ```

### 4. Setting up the Backend
1. In VS Code, open a new terminal (Terminal > New Terminal).
2. Navigate to the backend folder and install dependencies:
   ```bash
   cd backend
   npm install
   ```
3. In the `backend` folder, create a new file named `.env` and paste the following, replacing the placeholders with your actual keys from Step 2:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://your_username:your_password@cluster0...mongodb.net/taskflow?retryWrites=true&w=majority
   JWT_SECRET=any_random_long_string_for_security
   GEMINI_API_KEY=your_copied_gemini_api_key
   ```
4. Start the backend server:
   ```bash
   npm run dev
   ```
   You should see a message saying the server is running on port 5000 and MongoDB is connected.

### 5. Setting up the Frontend
1. In VS Code, open a second terminal window (click the '+' icon in the terminal panel to open a split/new terminal).
2. Navigate to the frontend folder and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
3. In the `frontend` folder, create a new file named `.env` and paste the following:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
4. Start the frontend development server:
   ```bash
   npm run dev
   ```
5. Open your browser and go to `http://localhost:5173`. The application is now running locally!

---

## API Documentation

### Auth
* `POST /api/auth/register` - Register a new user
* `POST /api/auth/login` - Login and receive JWT
* `GET /api/auth/me` - Get current authenticated user

### Boards
* `GET /api/boards` - Get all boards for logged-in user
* `POST /api/boards` - Create a new board
* `GET /api/boards/:id` - Get a specific board
* `PUT /api/boards/:id` - Rename/update board
* `DELETE /api/boards/:id` - Delete board and its tasks

### Tasks
* `GET /api/tasks?boardId=...` - Get tasks for a board (supports search, sort, filters)
* `POST /api/tasks` - Create a task
* `PUT /api/tasks/:id` - Update a task (used for drag and drop status updates)
* `DELETE /api/tasks/:id` - Delete a task

### AI & Analytics
* `POST /api/ai/suggest` - Generate AI estimates from title
* `GET /api/dashboard/analytics` - Get charts data
* `GET /api/activity/recent` - Get recent user activity logs

---

## Live Demo Test Credentials
* Email: test@test.com
* Password: password123

---

## Known Issues & Future Improvements
* Real-time Collaboration: Currently, users cannot share boards. Integrating Socket.io for live multi-user updates would be the next big step.
* Pagination: The tasks API fetches all tasks for a board. For massive boards, server-side pagination or infinite scrolling should be implemented.
