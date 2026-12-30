# Incident Tracker

The Frigga Incident Tracker is a Frigga Cloud Labs MERN assessment project for
recording and managing service incidents from a single dashboard.

## Features & functionality

- Create incidents with a title, service name, severity, and summary.
- List incidents and filter them by status and severity.
- Update an incident's status.
- Delete incidents.
- View active and total incident counts.

## Technologies used

- MongoDB Atlas
- Express.js
- React.js
- Vite
- Node.js
- Mongoose
- Code0 (VS Code extension)

## Application architecture

```text
server/
  server.js
  src/
    config/       MongoDB connection
    controllers/  Incident request handlers
    middleware/   Error handling
    models/       Mongoose schemas
    routes/       Express API routes
client/
  src/            React application and styles
  public/         Static assets
```

The Express API is mounted at `/api/incidents`:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/incidents?status=OPEN&severity=HIGH` | List incidents; `status` and `severity` filters are optional |
| `POST` | `/api/incidents` | Create an incident |
| `PATCH` | `/api/incidents/:id` | Update incident fields, including status |
| `DELETE` | `/api/incidents/:id` | Delete an incident |

## Setup & installation

Install backend dependencies and create `server/.env` with your own MongoDB
Atlas connection string:

```sh
cd server
npm install
```

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
```

Do not commit `server/.env` or share its connection string. Then install the
frontend dependencies:

```sh
cd ../client
npm install
```

## Run instructions

From `server/`, start the API:

```sh
node server.js
```

In another terminal, from `client/`, start the frontend:

```sh
npm run dev -- --host 127.0.0.1
```

The API listens at `http://localhost:5000`; open the local Vite URL printed in
the frontend terminal.

## Screenshots

![Incident Tracker dashboard](./screenshots/dashboard.png)

*Dashboard overview with the incident form and active incident count.*

![Incident list and filters](./screenshots/incident-list.png)

*Incident list showing severity, status, and delete controls.*

## AI development experience

The Code0 VS Code extension assisted with implementation iterations and
development workflows for the incident tracker. Suggested changes were checked
against the repository's API implementation and frontend build before being
considered complete.

## Code0 tasks

| Task | How Code0 Helped | Independent Verification | Final Outcome |
| --- | --- | --- | --- |
| Incident CRUD dashboard | Assisted with React form, incident cards, and create/update/delete API calls | Compared requests with the Express routes and controller; ran the Vite production build | Users can create, list, update, and delete incidents from the UI |
| Status and severity filtering | Helped wire filter controls to query parameters | Checked the frontend query construction against the controller's supported filters | The list supports status and severity filters |
| Dashboard styling | Helped create responsive dark-slate layout and severity badges | Reviewed the stylesheet and validated it through the frontend build | Responsive form and incident list with severity indicators |
| GET response handling | Helped account for HTTP 304 responses without parsing an empty body | Inspected the GET handlers and rebuilt the frontend | HTTP 200 responses parse normally; HTTP 304 keeps existing incident state |

## Known limitations

- **Atlas network access:** The assessment environment may need MongoDB Atlas
  Network Access configured with `0.0.0.0/0`. This allows connections from any
  IP and is not recommended for production; use a restricted IP allowlist
  wherever possible.
- **DNS SRV/TXT issues:** If DNS cannot resolve records required by a
  `mongodb+srv://` URI, the Atlas-provided legacy `mongodb://` shard URI can be
  used as a workaround. Keep it private in `server/.env`.
- **Intermittent npm TLS errors:** Retry installation with npm's registry and
  retry flags:

  ```sh
  npm install --registry=https://registry.npmjs.org/ --fetch-retries=5 --fetch-retry-mintimeout=20000 --fetch-retry-maxtimeout=120000
  ```

- **Preview toast:** A non-blocking `Unauthorized` toast has been observed in a
  preview even when incident CRUD succeeds. Confirm actual API response status
  and browser/network logs when diagnosing it.
