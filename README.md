# DailyDigest – AI-Powered News Aggregation Platform

DailyDigest is a full-stack, AI-powered news aggregation application that brings national and international news together in one place. It allows users to explore news across multiple categories, search for articles, generate AI-powered summaries, bookmark articles, and maintain their reading history.

The platform aims to make news consumption easier, faster, and more informative through artificial intelligence.

## Key Features

- **News Aggregation:** Access national and international news from multiple categories.
- **Category-Based Browsing:** Explore Technology, Business, Sports, Science, Entertainment, Health, Politics, and General news.
- **News Search:** Search for articles based on keywords.
- **AI-Powered Summarization:** Generate concise article summaries using Google Gemini.
- **Google Authentication:** Sign in using a Google account.
- **User Sessions:** Maintain authenticated user sessions.
- **Bookmarks:** Save articles and manage bookmarked content.
- **Reading History:** Track previously opened articles, remove individual entries, or clear history.
- **Navigation:** Navigate between application views using browser back and forward controls.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | Google Sign-In, JWT |
| AI Integration | Google Gemini API |
| News API | Currents API |
| Version Control | Git, GitHub |

## Project Structure

```text
DailyDigest/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/rishabhbyte6/DailyDigest.git
cd DailyDigest
```

### 2. Install Dependencies

Install the root, backend, and frontend dependencies:

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
CURRENTS_API_KEY=your_currents_api_key
GEMINI_API_KEY=your_gemini_api_key
GOOGLE_CLIENT_ID=your_google_client_id
JWT_SECRET=your_random_secret
```

Create another `.env` file inside the `frontend` folder:

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

Replace the placeholder values with your own credentials.

**Important:** Never upload actual API keys, database credentials, JWT secrets, or `.env` files to GitHub.

### 4. Start the Application

From the root `DailyDigest` directory, run:

```bash
npm run dev
```

This starts the backend and frontend development servers together.

Open the frontend in your browser:

```text
http://localhost:5173
```

Backend API:

```text
http://localhost:5000
```

Make sure MongoDB is accessible and the required API credentials are configured before starting the application.

## External API Integrations

- **Currents API:** Fetches news articles.
- **Google Gemini API:** Generates AI-powered article summaries.
- **Google Identity Services:** Provides Google Sign-In authentication.
- **MongoDB:** Stores user information, bookmarks, and reading history.

## Future Scope

- Personalized news recommendations.
- Advanced news filtering and sorting.
- Additional news API integrations.
- Improved AI-generated insights.
- Dark mode and accessibility improvements.
- Deployment and cloud hosting.

## Application Screenshots

### Homepage
![DailyDigest Homepage](screenshots/01-homepage.png)

### AI-Powered Article Summary
![AI Summary](screenshots/02-ai-summary.png)

### Saved Articles
![Saved Articles](screenshots/03-bookmarks.png)

### Reading History
![Reading History](screenshots/04-reading-history.png)

## Author

**Rishabh Vishwakarma**

GitHub: https://github.com/rishabhbyte6

---

*DailyDigest – Stay Informed. Stay Ahead.*