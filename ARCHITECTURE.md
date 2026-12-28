# Vendor platform — architecture (self‑project)

A small full‑stack CRUD app: **React** UI talks to a **FastAPI** API, which persists **vendors** in **PostgreSQL** via **SQLAlchemy**.

---

## 1. System overview

```
┌─────────────────┐     HTTP (JSON)      ┌──────────────────────┐
│ vendor-frontend │ ◄──────────────────► │ vendor_platform      │
│ localhost:3000  │                      │ localhost:8000       │
└────────┬────────┘                      └──────────┬───────────┘
         │                                            │
         │  React Router pages                        │  FastAPI routes
         │  api.js (axios)                            │  SQLAlchemy models
         │                                            ▼
         │                                 ┌──────────────────────┐
         │                                 │ PostgreSQL           │
         └────────────────────────────────►│ table: vendors       │
                                           └──────────────────────┘
```

| Layer | Folder | Role |
|--------|--------|------|
| UI | `vendor-frontend/src/pages` | Screens and user actions |
| API client | `vendor-frontend/src/api.js` | One function per HTTP endpoint |
| HTTP API | `vendor_platform/app/routes/vendor.py` | Validation + DB operations |
| Schema | `vendor_platform/app/schemas/vendor.py` | Request/response shapes |
| Model | `vendor_platform/app/models/vendor.py` | Database table mapping |

---

## 2. REST API (backend)

Base path: **`/vendors`**

| Method | Path | Handler | What it does |
|--------|------|---------|----------------|
| **POST** | `/vendors/` | `create_vendor` | Insert row; returns `VendorResponse` (201) |
| **GET** | `/vendors/` | `get_vendors` | Return all rows |
| **GET** | `/vendors/{vendor_id}` | `get_vendor` | One row or 404 |
| **PUT** | `/vendors/{vendor_id}` | `update_vendor` | Replace fields; returns updated row |
| **DELETE** | `/vendors/{vendor_id}` | `delete_vendor` | Remove row; returns message |

**Important:** Static paths (`/vendors/search`, etc.) must be registered **before** `/vendors/{vendor_id}` if you add them later.

### Request body (create & update)

JSON uses **snake_case** (Python/Pydantic convention):

```json
{
  "name": "Jane Vendor",
  "email": "jane@example.com",
  "company_name": "Acme Inc"
}
```

`name` must be at least 3 characters. `email` must be a valid email and is **unique** in the database.

### Response (single vendor)

```json
{
  "id": 1,
  "name": "Jane Vendor",
  "email": "jane@example.com",
  "company_name": "Acme Inc"
}
```

---

## 3. Frontend routes (UI)

| URL | Page | API called |
|-----|------|------------|
| `/` | Register | `POST /vendors/` |
| `/vendors` | List (table + actions) | `GET /vendors/` |
| `/vendors/:id` | Detail (read + delete) | `GET`, `DELETE /vendors/{id}` |
| `/vendors/:id/edit` | Edit form | `GET` then `PUT /vendors/{id}` |

### File map

```
src/
  api.js                 # fetchVendors, fetchVendorById, create, update, delete
  App.js                 # Router definitions
  components/
    PageShell.js         # Header + nav (Home | Vendors)
    ContentCard.js       # White card wrapper
    PageHeading.js       # Page title + description
    VendorForm.js        # Shared create/edit fields
  pages/
    RegisterPage.js
    VendorsListPage.js
    VendorDetailPage.js
    VendorEditPage.js
```

---

## 4. Logic flow per feature

### Create (register)

1. User submits form → `createVendor({ name, email, companyName })`.
2. `api.js` maps `companyName` → `company_name`.
3. Backend validates `VendorCreate`, inserts, returns row with `id`.
4. UI shows success link to **View vendor #{id}**.

### List

1. `VendorsListPage` mounts → `fetchVendors()`.
2. Table renders rows; **View / Edit / Delete** per row.
3. **Delete** asks for confirm → `deleteVendor(id)` → removes row from local state.

### Get one (detail)

1. `useParams().vendorId` → `fetchVendorById(id)`.
2. Definition list styled as a two-column table.
3. **Delete** → `deleteVendor` → navigate to `/vendors`.

### Update

1. Load vendor into form fields (`company_name` → `companyName` in React state).
2. Submit → `updateVendor(id, fields)` (full body, same as create).
3. On success → redirect to detail page.

---

## 5. Error handling

- **422** — body failed validation (e.g. missing `company_name`, name too short).
- **404** — `vendor_id` not found.
- Frontend: `formatApiError()` reads FastAPI `detail` and shows a readable message.

---

## 6. Run locally

**Backend** (from `vendor_platform`, with DB created and `.env` set):

```bash
python -m uvicorn app.main:app --reload
```

**Frontend** (from `vendor-frontend`):

```bash
npm start
```

- API docs: http://localhost:8000/docs  
- UI: http://localhost:3000  

CORS allows `http://localhost:3000` in `app/main.py`.

---

## 7. Design choices (portfolio notes)

- **Single API module** — easy to test and swap `axios` for `fetch` later.
- **Pages match REST resources** — list / detail / edit mirrors how you’d document the API.
- **Snake_case on the wire, camelCase in React state** — mapping only in `api.js`.
- **No global store** — each page loads what it needs; fine for a learning CRUD app.

This is enough to explain the project in an interview: *browser → REST → ORM → SQL → back as JSON*.