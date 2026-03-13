# V Library

## Current State
New project with no existing features.

## Requested Changes (Diff)

### Add
- Login page with hardcoded credentials (username: kunwar, password: 123456)
- Session-based authentication that persists across devices
- Books management: add book (title, author, ISBN, quantity), delete book, view all books
- Students management: add student (name, ID, contact), delete student, view all students
- Book issuance: issue a book to a student, return a book, view issued books with due dates
- Dashboard with summary stats (total books, students, issued books)

### Modify
- None

### Remove
- None

## Implementation Plan
1. Backend: auth with hardcoded credentials, books CRUD, students CRUD, issue/return book tracking
2. Frontend: login page, dashboard, books page, students page, issued books page with navigation
