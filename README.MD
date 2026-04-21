# 📦 File Processing API (Nodewave Test)

A simple backend service for uploading, processing, and managing Excel files with asynchronous (fire-and-forget) processing, including retry mechanism.

---

# 🚀 Tech Stack

* Node.js
* TypeScript
* Prisma ORM
* MySQL
* XLSX (Excel parser)

---

# ⚙️ Setup & Installation

```bash
# install dependencies
npm install

# setup database
npx prisma migrate dev

# generate prisma client
npx prisma generate

# run project
npm run dev
```

---

# 📁 Folder Structure (Simplified)

```
src/
  controllers/
  services/
  routes/
  utils/
prisma/
```

---

# 📌 API Endpoints

## 1. Upload File

```
POST /files/upload
```

**Description:**
Upload a file and process it asynchronously.

**Behavior:**

* Create file record with status `IN_PROGRESS`
* Process Excel in background
* Update status to `DONE` or `FAILED`

**Response:**

```json
{
  "id": 1,
  "filename": "dummy.xlsx",
  "status": "IN_PROGRESS",
  "createdAt": "2026-04-21T15:00:00Z"
}
```

---

## 2. Get All Files (Pagination + Filtering + Search)

```
GET /files
```

**Query Params:**

* `page` (default: 1)
* `limit` (default: 10)
* `search` (filename)
* `status` (IN_PROGRESS / DONE / FAILED)

**Example:**

```
/files?search=dummy&status=DONE&page=1&limit=10
```

**Response:**

```json
{
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 3,
    "totalPage": 1
  }
}
```

---

## 3. Retry Processing

```
POST /files/:id/retry
```

**Description:**
Retry processing for files with `FAILED` status.

**Rules:**

* Only allowed if status = `FAILED`
* Reset status → `IN_PROGRESS`
* Reprocess file
* Update to `DONE` or `FAILED`

---

# 🔄 Processing Flow

## Upload Flow (Fire & Forget)

```
Client Request
     ↓
Create File (IN_PROGRESS)
     ↓
Return Response Immediately ✅
     ↓
Background Process (Excel Parsing)
     ↓
Save Data to DB
     ↓
Update Status (DONE / FAILED)
```

---

## Retry Flow

```
Check File Status
     ↓
If FAILED → Reprocess
     ↓
Delete Previous Rows
     ↓
Process Again
     ↓
Update Status
```

---

# 📊 Database Design

## File

* id
* filename
* status (IN_PROGRESS / DONE / FAILED)
* createdAt

## FileRow

* id
* name
* fileId (relation to File)

---

# 🧠 Notes & Assumptions

* File processing uses `setTimeout` to simulate background jobs (fire-and-forget).
* In real-world applications, this should be handled using job queue systems like:

  * BullMQ
  * RabbitMQ
* Excel file is read from local `/uploads` folder.

---

# 🧪 Testing

## Postman Collection

Included in this repository:
`Nodewave.postman_collection.json`

Import it into Postman to test all endpoints easily.

## Normal Flow

1. POST `/files/upload`
2. Wait until status becomes `DONE`
3. GET `/files`

## Failure Simulation

* Change file path to invalid → force `FAILED`

## Retry Flow

1. Ensure file status = `FAILED`
2. POST `/files/:id/retry`
3. Status → `DONE`

---

# ✨ Features Implemented

* ✅ Asynchronous file processing (fire-and-forget)
* ✅ Excel parsing
* ✅ Database persistence
* ✅ Pagination
* ✅ Filtering & search
* ✅ Retry mechanism
* ✅ Duplicate prevention on retry

---

# 📌 Conclusion

This project demonstrates a basic backend system that handles:

* async processing
* retry mechanism
* data consistency

while keeping the implementation simple and easy to understand.

---
