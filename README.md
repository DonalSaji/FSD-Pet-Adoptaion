# 🐾 Pet Adoption & Care System — Full Stack

This app was converted from a `localStorage`-only React app into a full-stack app with a
**Node.js + Express** backend and a **SQLite** database (via `better-sqlite3`). The React
frontend now talks to the API using **Axios** instead of reading/writing `localStorage`.

```
FSD-Pet-Adoptaion/
├── src/                      # React frontend (unchanged UI/animations)
│   ├── api/petApi.js         # Axios calls to the Express backend
│   └── App.jsx               # Tabs: Adoption Form, Add Animal, Pet Tinder, View Animals
├── .env                      # REACT_APP_API_URL for the frontend
└── server/                   # Express + SQLite backend
    ├── db/database.js        # DB connection, schema, seed data
    ├── routes/
    │   ├── animals.js        # Full CRUD for pets (Create/Read/Update/Delete)
    │   ├── adoptions.js      # Adoption application submissions
    │   └── matches.js        # Pet Tinder matches
    └── server.js
```

## Run it locally

**Backend** (from the repo root):
```bash
cd server
npm install
npm start        # http://localhost:5001 — auto-creates & seeds server/db/petadoption.db
```

**Frontend** (in a second terminal, from the repo root):
```bash
npm install
npm start         # http://localhost:3000
```
The frontend reads the API URL from `.env` (`REACT_APP_API_URL=http://localhost:5001/api`).
If you change the backend port, update this and restart `npm start` (CRA only reads `.env` at
startup).

> **Port note:** if 5001 (or 5000) is already taken on your machine (common on macOS due to
> AirPlay Receiver on port 5000), change `PORT` in `server/server.js` and the matching value in
> `.env`, then restart both.

## What changed vs. the original app

- **Animals** (pets to adopt) are now stored in and served from SQLite instead of
  `localStorage.petAnimals`. Full CRUD is implemented:
  - **Create** — "Add Animal" tab → `POST /api/animals`
  - **Read** — "View Animals" / "Pet Tinder" tabs → `GET /api/animals`
  - **Update** — new ✏️ Edit button on each animal card in "View Animals" → `PUT /api/animals/:id`
    (also used internally to flip status available → pending → adopted)
  - **Delete** — new 🗑️ Delete button on each animal card → `DELETE /api/animals/:id`
- **Adoption applications** (the main form) are now saved via `POST /api/adoptions` instead of
  `localStorage.petAdoptionData`.
- **Matches** (Pet Tinder) are now saved via `POST /api/matches` instead of
  `localStorage.petMatches`.
- **Validation**: the server rejects missing/invalid fields (name, category, breed, age, valid
  email, etc.) with a 400 and a list of error messages; the UI surfaces these in a banner at the
  top of the page. Success actions (add/edit/delete/match/submit) show a green banner; failures
  show a red one.

## API Reference

| Method | Endpoint            | Description                          |
|--------|----------------------|---------------------------------------|
| GET    | /api/animals         | All animals (`?status=`, `?category=` filters) |
| GET    | /api/animals/:id     | Single animal                         |
| POST   | /api/animals         | Add a new animal                      |
| PUT    | /api/animals/:id     | Edit an animal (full or partial)      |
| DELETE | /api/animals/:id     | Remove an animal                      |
| GET    | /api/adoptions       | All adoption applications             |
| POST   | /api/adoptions        | Submit a new adoption application     |
| GET    | /api/matches          | All recorded matches                  |
| POST   | /api/matches           | Record a new match                    |
| DELETE | /api/matches/:id       | Remove a match                        |
| GET    | /api/health            | Health check                          |

## Deployment

**Backend (Render or Railway):** create a Web/Node service pointing at the `server/` directory
(Build: `npm install`, Start: `npm start`). Note SQLite's file lives on local disk — fine for a
class demo, but not persistent across redeploys on free tiers; attach a persistent disk or move
to a managed DB for production use.

**Frontend (Vercel, or Render/Railway static site):** deploy the repo root (Build:
`npm run build`, Publish/output directory: `build`). Set an environment variable
`REACT_APP_API_URL` to your deployed backend URL + `/api` (e.g.
`https://your-api.onrender.com/api`).

---



This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
