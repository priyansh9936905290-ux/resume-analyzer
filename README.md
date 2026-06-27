# Resume Analyzer 📄🔍

An AI-powered web application that analyzes resumes to measure their ATS (Applicant Tracking System) compatibility, extracts key skills, identifies formatting and content weaknesses, and offers detailed recommendations. Built using a modern React frontend and a Node.js/Express backend integrated with Google Gemini AI.

---

## 🚀 Key Features

*   **ATS Score Evaluation**: Calculates a professional compatibility score out of 100 based on modern recruitment standards.
*   **AI-Powered Feedback**: Leverages Google's Gemini AI to analyze resume text, identifying strengths, weaknesses, and key improvement areas.
*   **Resume Parsing**: Seamlessly parses uploaded PDF documents into plain text using `pdf-parse`.
*   **Mock Interview Simulator**: Conducts automated technical and behavioral Q&A sessions to test candidate capabilities and provide Gemini-powered evaluations.
*   **Robust Dual-Storage Architecture**: Connects to a cloud-hosted MongoDB instance, with an automatic, zero-config fallback to a local JSON database if MongoDB is offline or unavailable.
*   **Secure Authentication**: User sign-up and login secured with bcrypt password-hashing and JWT-based session tokens.
*   **Responsive UI**: Lightning-fast, modern single-page client built with React and Vite.

---

## 🛠️ Tech Stack

### Frontend
*   **Framework**: React 19 (Vite)
*   **Styling**: Custom CSS (responsive design)

### Backend
*   **Runtime**: Node.js
*   **Framework**: Express
*   **File Uploads**: Multer
*   **PDF Parsing**: pdf-parse
*   **AI SDK**: `@google/generative-ai` (Gemini API)

### Database & Security
*   **Database**: MongoDB (Mongoose) / Local JSON DB fallback
*   **Authentication**: JSON Web Tokens (JWT) & bcryptjs

---

## 📁 Project Structure

```
resume-analyzer/
├── client/              # React frontend (Vite)
│   ├── src/             # Application source code
│   │   ├── pages/       # Login, Register, Dashboard, & Analyzer components
│   │   ├── App.jsx      # Main application router and state
│   │   └── index.css    # Core styling system
│   └── package.json     # Client-side dependencies and scripts
│
├── server/              # Express backend API
│   ├── middleware/      # JWT auth verification middleware
│   ├── models/          # Mongoose DB schemas (User, Analysis)
│   ├── uploads/         # Temporary folder for resume uploads
│   ├── index.js         # Core Express app and Gemini integrations
│   ├── localDb.js       # Fallback JSON database mechanism
│   └── package.json     # Server-side dependencies
└── README.md            # Project documentation
```

---

## 🔧 Installation & Setup

### Prerequisites
*   Node.js (v18 or higher recommended)
*   NPM
*   Google Gemini API Key (get one from [Google AI Studio](https://aistudio.google.com/))
*   MongoDB connection string (optional - falls back to local storage automatically if not provided)

### Step 1: Clone the Repository
```bash
git clone <your-repository-url>
cd resume-analyzer
```

### Step 2: Configure Server Environment Variables
Navigate to the `server/` directory and create a `.env` file:
```bash
cd server
cp .env.example .env
```
Open the `.env` file and enter your credentials:
```env
GEMINI_API_KEY=your_gemini_api_key_here
MONGO_URI=your_mongodb_connection_string_here  # Optional
JWT_SECRET=your_jwt_secret_key_here
```

### Step 3: Install Dependencies
Run the installation command in both the `client` and `server` folders.

**For Server:**
```bash
cd server
npm install
```

**For Client:**
```bash
cd ../client
npm install
```

---

## 🏃 Running the Application

To run the application locally, start both the backend server and frontend client.

### Start the Backend Server
From the `server/` directory:
```bash
node index.js
```
The server will start running on `http://localhost:5000`.

### Start the Frontend Client
From the `client/` directory:
```bash
npm run dev
```
The client will start running (usually on `http://localhost:5173`). Open the URL in your browser to begin analyzing resumes!

---

## 📝 License

This project is licensed under the ISC License. See the packages for more details.
