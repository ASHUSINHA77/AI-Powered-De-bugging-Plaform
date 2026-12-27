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

## ⚙️ Run Locally in VS Code

### 1. Install prerequisites

- Node.js 24
- pnpm 11.25.0
- PostgreSQL, running locally
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

Open this project folder in VS Code and open its integrated terminal. Check the versions.

```bash
node --version
pnpm --version
```

If pnpm is not installed, enable it with Corepack if available.

```bash
corepack enable
corepack prepare pnpm@11.25.0 --activate
```

### 2. Install dependencies

From the project root, run

```bash
pnpm install --frozen-lockfile
```

### 3. Prepare PostgreSQL

Start your local PostgreSQL server. Create an empty database named `debugai` using pgAdmin or, if your local PostgreSQL user has permission, run

```bash
createdb debugai
```

Use the connection URL for your local PostgreSQL user in the next step. The backend creates the application tables when it starts.

### 4. Configure local environment variables

Create a file named `.env` in the project root. Replace the placeholders with your own values.

```bash
DATABASE_URL='postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/debugai'
GEMINI_API_KEY='YOUR_GEMINI_API_KEY'
SESSION_SECRET='YOUR_RANDOM_SECRET'
PORT=5000
```

Generate a random session secret with `openssl rand -hex 32` and paste the result into `SESSION_SECRET`. If your local PostgreSQL uses a different authentication method, use its actual connection URL.

Keep `.env` private. It is ignored by Git. The backend reads environment variables from the shell, so load the file in the backend terminal before starting it.

### 5. Start the backend

In the first terminal, from the project root, run

```bash
set -a
source .env
set +a
pnpm --filter @workspace/api-server dev
```

Leave this terminal running. The API listens on port 5000.

### 6. Start the frontend

Open a second VS Code terminal in the project root and run

```bash
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/debugai dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. The frontend forwards API requests to the backend on port 5000.

### 7. Try the app

Register a local account, create a session, and click **Run AI Analysis**. Gemini analysis requires a working API key and available quota.

To stop either server, press `Ctrl+C` in its terminal. If the database connection fails, check that PostgreSQL is running and that `DATABASE_URL` matches your local database. If analysis fails, check the backend terminal and your Gemini API configuration.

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
