# DailyDigest – AI-Powered News Aggregation Platform

## 1. Project Overview

DailyDigest is a full-stack, AI-powered news aggregation platform built to make staying informed easier and faster.

It brings national and international news together in one place, allowing users to explore different categories, search for articles, generate AI-powered summaries, save interesting articles, and keep track of their reading history.

The application combines news aggregation with artificial intelligence to provide a more convenient and informative news-reading experience.

## 2. Key Features

- **News Aggregation:** Fetches national and international news articles.
- **Category-Based Browsing:** Explore Technology, Business, Sports, Science, Entertainment, Health, Politics, and General news.
- **News Search:** Find articles using keywords.
- **AI-Powered Summarization:** Generate concise article summaries using Google Gemini.
- **Google Authentication:** Sign in using a Google account.
- **User Sessions:** Maintain authenticated sessions.
- **Bookmarks:** Save, view, and remove favourite articles.
- **Reading History:** Track previously opened articles, remove individual entries, or clear the complete history.
- **Browser Navigation:** Navigate between application views using browser back and forward controls.

## 3. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | Google Sign-In, JWT |
| AI Integration | Google Gemini API |
| News Integration | Currents API |
| Version Control | Git, GitHub |
| AI Development Assistant | Code0 |

## 4. Project Structure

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
├── screenshots/
│   ├── 01-homepage.png
│   ├── 02-ai-summary.png
│   ├── 03-bookmarks.png
│   └── 04-reading-history.png
│
├── package.json
├── package-lock.json
└── README.md
```

## 5. Application Architecture

DailyDigest uses a client-server architecture based on the MERN stack.

### How the Application Works

1. **User Interface:** React displays news articles and application features.
2. **Backend Processing:** Express receives requests from the frontend and handles application logic.
3. **News Collection:** The backend fetches news articles from the Currents API.
4. **AI Summarization:** Google Gemini generates summaries when users request them.
5. **Data Storage:** MongoDB stores user information, bookmarks, and reading history.
6. **Authentication:** Google Sign-In verifies users, while the backend manages authenticated sessions.

### Architecture Diagram

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Express Backend]
    C --> D[(MongoDB)]
    C --> E[Currents API]
    C --> F[Google Gemini API]
    B --> G[Google Sign-In]
    G --> C
```

In simple terms, React handles what users see, Express handles requests, MongoDB stores their data, and external services provide news and AI summaries.

## 6. Installation and Setup

Follow these steps to run DailyDigest locally.

### Step 1: Clone the Repository

```bash
git clone https://github.com/rishabhbyte6/DailyDigest.git
cd DailyDigest
```

### Step 2: Install Dependencies

Install dependencies in the root, backend, and frontend directories.

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the `backend` directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
CURRENTS_API_KEY=your_currents_api_key
GEMINI_API_KEY=your_gemini_api_key
GOOGLE_CLIENT_ID=your_google_client_id
JWT_SECRET=your_random_secret
```

Create another `.env` file inside the `frontend` directory.

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

Replace the placeholder values with your own credentials.

**Important:** Never upload actual API keys, database credentials, JWT secrets, or `.env` files to GitHub.

### Step 4: Start the Application

From the root project directory, run:

```bash
npm run dev
```

This starts the frontend and backend development servers together.

Open the application in your browser:

```text
http://localhost:5173
```

Backend API:

```text
http://localhost:5000
```

Make sure MongoDB is accessible and all required environment variables are configured.

## 7. Application Screenshots

### Homepage

The homepage displays the latest news articles with category-based browsing and search functionality.

![DailyDigest Homepage](screenshots/01-homepage.png)

### AI-Powered Article Summary

Users can generate concise summaries of articles using Google Gemini.

![AI Summary](screenshots/02-ai-summary.png)

### Saved Articles

Users can bookmark articles and access them later.

![Saved Articles](screenshots/03-bookmarks.png)

### Reading History

Users can view their previously opened articles and manage their reading history.

![Reading History](screenshots/04-reading-history.png)

## 8. Testing and Verification

The main application features were manually tested to verify their functionality.

| Feature | Test Performed | Result |
|---|---|---|
| News Feed | Fetching and displaying news articles | Passed |
| Categories | Switching between news categories | Passed |
| Search | Searching for news articles | Passed |
| AI Summaries | Generating article summaries | Passed |
| Google Authentication | Login, session verification, and logout | Passed |
| Bookmarks | Saving, viewing, and removing articles | Passed |
| Reading History | Adding, viewing, removing, and clearing history | Passed |
| Navigation | Testing browser back and forward navigation | Passed |

### Validation and Error Handling

- Authentication is required to access personal bookmarks and reading history.
- Invalid or incomplete article data is rejected by the backend.
- Duplicate bookmarks are handled appropriately.
- Invalid article URLs are rejected.
- API errors are handled to reduce unexpected application failures.

## 9. Known Limitations

- News availability depends on the Currents API and its usage limits.
- AI summaries depend on Google Gemini API availability and usage limits.
- Google Sign-In requires valid OAuth client configuration.
- The application currently runs locally and requires the backend, frontend, and database to be configured.
- News content and article availability depend on external providers.

## 10. AI-Assisted Development Experience – Code0

Code0 was used as an AI development assistant during the development of DailyDigest.

It helped with understanding the application structure, working with backend components, and troubleshooting development issues.

### Development Activities

The following activities describe the areas where Code0 assistance was used:

| Development Activity | How Code0 Helped | Independent Verification |
|---|---|---|
| Understanding Backend Architecture | Assisted in understanding the Express backend structure and request flow. | Reviewed the project folders and backend files. |
| Health Check API | Assisted with developing the backend health-check functionality. | Ran the endpoint and checked its response. |
| Backend Route Organization | Assisted in understanding and organizing Express routes. | Reviewed route files and API connections. |
| API Debugging and Testing | Assisted in identifying and troubleshooting backend API issues. | Tested API responses and verified application behaviour. |

Code0 was used as a development assistant rather than a replacement for understanding or testing the application. The generated suggestions were reviewed and the relevant functionality was tested during development.

## 11. Future Scope

Some improvements that could be added in future versions include:

- Personalized news recommendations.
- Advanced news filtering and sorting.
- Additional news API integrations.
- Improved AI-generated insights.
- Dark mode and accessibility improvements.
- Deployment and cloud hosting.

## 12. Author

**Rishabh Vishwakarma**

GitHub: https://github.com/rishabhbyte6

---

*DailyDigest – Stay Informed. Stay Ahead.*