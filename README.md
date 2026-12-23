# 🚀 DebugAI
### AI-Powered Debugging Platform

<p align="center">
  **Debug smarter. Understand errors faster. Write better code.**
</p>

<p align="center">
  An intelligent debugging platform powered by Google Gemini that helps developers understand programming errors, analyze code, and receive AI-generated suggestions for potential fixes.
</p>

<p align="center">
  <a href="https://ai-powered-de-bugging-plaform.onrender.com">🌐 Live Demo</a> •
  <a href="https://github.com/ASHUSINHA77/AI-Powered-De-bugging-Plaform">📂 Source Code</a>
</p>

---

## ✨ Overview

DebugAI is a full-stack AI-powered debugging application designed to simplify the process of identifying and understanding programming errors.

Instead of spending time manually searching for solutions, developers can submit their code and receive AI-powered explanations, error analysis, and suggested corrections through Google's Gemini API.

The platform also maintains debugging sessions using PostgreSQL, allowing users to manage and revisit their debugging activity.

**The goal is simple:** Make debugging more understandable, efficient, and accessible for developers.

## 🌐 Live Application

<p align="center">
  ### Try DebugAI
  Experience AI-powered code analysis through the deployed application.
  
  **[🚀 OPEN DEBUGAI](https://ai-powered-de-bugging-plaform.onrender.com)**
</p>

**Repository:** [ASHUSINHA77 / AI-Powered-De-bugging-Plaform](https://github.com/ASHUSINHA77/AI-Powered-De-bugging-Plaform)

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| AI Integration | Google Gemini API |
| API Communication | REST APIs |
| Deployment | Render |
| Package Manager | pnpm |

## 🚀 Key Features

### 🤖 AI-Powered Code Analysis
- Integrates Google Gemini API for intelligent code analysis.
- Explains programming errors in an understandable manner.
- Generates potential corrected-code suggestions.
- Helps developers understand the cause of coding issues.

### 💻 Debugging Session Management
- Create and manage debugging sessions.
- Store submitted code and debugging results.
- Maintain debugging history using PostgreSQL.

### 🔗 Backend & API Integration
- REST API-based communication between frontend and backend.
- Node.js and Express.js handle backend operations.
- PostgreSQL provides persistent data storage.

### 🔐 Configuration & Security
- Environment-based configuration for sensitive credentials.
- Session secret management.
- Database-backed application functionality.

## 🏗️ Application Architecture

DebugAI follows a frontend-backend architecture with AI integration and persistent database storage.

```text
             USER
               |
               v
        REACT FRONTEND
               |
               v
       EXPRESS REST APIs
               |
        +------+------+
        |             |
        v             v
    POSTGRESQL    GEMINI API
        |             |
        v             v
   SESSION DATA   AI ANALYSIS
        |             |
        +------+------+
               |
               v
       RESULTS TO USER
```

## ⚙️ Getting Started

Follow these steps to run DebugAI locally.

### Prerequisites

Make sure you have the following installed:

- Node.js 24
- pnpm 11.25.0
- PostgreSQL
- Google Gemini API Key

### 1. Clone the Repository

```bash
git clone https://github.com/ASHUSINHA77/AI-Powered-De-bugging-Plaform.git
```

### 2. Navigate to the Project

```bash
cd AI-Powered-De-bugging-Plaform
```

### 3. Install Dependencies

```bash
pnpm install --frozen-lockfile
```

### 4. Configure Environment Variables

Configure the following variables in your local environment:

```env
DATABASE_URL=your_postgresql_connection_string
GEMINI_API_KEY=your_gemini_api_key
SESSION_SECRET=your_session_secret
PORT=5000
```

**Important:** Never commit your actual API keys, passwords, or `.env` files to GitHub.

### 5. Start the Backend

```bash
pnpm --filter @workspace/api-server dev
```

### 6. Start the Frontend

Open another terminal and run:

```bash
PORT=5173
BASE_PATH=/
pnpm --filter @workspace/debugai dev
```

The Vite development proxy forwards `/api` requests to the backend running on port 5000.

## ☁️ Deployment

The application is deployed using Render.

The deployment configuration uses:

- GitHub for source code management.
- Render Web Service for application hosting.
- Render PostgreSQL for database hosting.
- Google Gemini API for AI-powered code analysis.
- Environment variables for production configuration.

Live application: **[Open DebugAI](https://ai-powered-de-bugging-plaform.onrender.com)**

For deployment configuration, refer to the included `render.yaml` file and the [Render documentation](https://render.com/docs).

## 🔒 Security & Best Practices

- Keep API keys and database credentials private.
- Use environment variables for sensitive configuration.
- Avoid submitting confidential source code or secrets for AI analysis.
- Review AI-generated code suggestions before applying them.
- Configure appropriate database backups and API usage limits.

## 🔮 Future Improvements

Potential areas for further development:

- Support for additional programming languages.
- More detailed debugging reports.
- Enhanced debugging history and session management.
- Improved code analysis and suggestion workflows.
- Additional developer productivity features.

## 👨‍💻 Developer

### Ashu Sinha

Engineering Student | Software Developer | Full-Stack Development

**Connect with me:**

- GitHub: [@ASHUSINHA77](https://github.com/ASHUSINHA77)
- LinkedIn: [Ashu Sinha](https://www.linkedin.com/in/sinha77ashu/)

**Project Links:**

- 🌐 [Live Application](https://ai-powered-de-bugging-plaform.onrender.com)
- 📂 [GitHub Repository](https://github.com/ASHUSINHA77/AI-Powered-De-bugging-Plaform)

---

<p align="center">
  **Built with ❤️ and a focus on making debugging easier.**
</p>

<p align="center">
  ⭐ If you find this project interesting, consider starring the repository!
</p>
