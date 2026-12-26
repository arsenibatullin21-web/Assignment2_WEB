# Assignment 2 — Courses API
Arsen Ibatulliin, SE-2535. Student ID: 254866. Last digit and variant: 6 (Courses).

## Run
Requires Node.js 22+.
```sh
npm install
npm start
npm run dev
```
Default address: http://localhost:3000. Set PORT to change the port.
Run tests with `npm test`. Tests use a temporary data file.

## Endpoints
| Method | Path | Success |
|---|---|---|
| GET | / | 200 |
| GET | /api/courses?level=beginner | 200 |
| GET | /api/courses/:id | 200 |
| POST | /api/courses | 201 + Location |
| PUT | /api/courses/:id | 200 |
| PATCH | /api/courses/:id | 200 |
| DELETE | /api/courses/:id | 204, empty body |

POST/PUT require title, instructor, level and credits. PATCH checks supplied fields.
Title and instructor are non-empty strings (max 100 characters). Level is beginner, intermediate or advanced. Credits is an integer 1–10.
Unknown fields are ignored. IDs and timestamps are server-managed.
Responses use {data}, lists use {count,data}, errors use {error:{status,message}}.
Validation errors include details. Server errors include requestId.
Unknown records/paths return 404; unsupported methods return 405 with Allow.
Express supports HEAD automatically for GET routes.

## Architecture
A request first receives a request ID, is logged, and its JSON body is parsed.
The router selects validation middleware and a controller.
The controller reads request values and calls the model, which validates resource fields and accesses data/courses.json through fs/promises.
The controller sends JSON as the view; there are no HTML templates.
Unknown routes and errors reach the final middleware, with the error handler registered last.

## What Express replaced
- Manual body stream reading and JSON parsing: express.json().
- Manual method/path matching: express.Router().
- Manual ID extraction: req.params.id.
- Manual query parsing: req.query.level.
- Manual JSON serialization and response headers: res.status().json().
- Manual propagation of rejected async handlers: Express 5 forwards them to the error handler.

## Postman
Import postman/assignment2.postman_collection.json (Collection v2.1).
Start the server, then run requests in order. Create stores the new id automatically for subsequent requests.
The collection includes every endpoint, filtering, and five required error cases.

## Submission
Submit this repository URL and A2_SE-2535_Ibatulliin.zip without node_modules.
ZIP and repository must contain the same code.
The assignment requires at least five meaningful commits over the work period.
Deadline: see Moodle.

## AI usage
OpenAI Codex assisted with implementation, documentation and API tests. The student must review and understand the code for the oral defense.

