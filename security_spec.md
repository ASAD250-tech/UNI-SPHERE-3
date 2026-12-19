# UNI SPHERE Security Specification (Phase 2)

## Data Invariants
1. Public Google sign-in users may ONLY initialize their own `users/{uid}` profile with `role: "student"` (except the bootstrapped verified admin email `mureedbloch678@gmail.com`).
2. Only Administrators may change `role` or `accountStatus`, create Teacher accounts, or manage `admins/{uid}`.
3. Private PII (`email`, `phone`) resides strictly in `users/{uid}` and is readable ONLY by the document owner or an Administrator. Non-PII roster info resides in `users_public/{uid}`.
4. Students CANNOT create, edit, or delete `attendance`, `grades`, `courses`, `labs`, `assignments`, `quizzes`, or `auditLogs`.
5. Students can read ONLY their own `attendance`, their own published `grades`, their own `submissions`, and their own `complaints`.
6. Private `conversations` are readable and writable ONLY by users listed in `participantIds` (or an Administrator).
7. `auditLogs` are strictly append-only (no update or delete allowed by anyone via client SDK).
8. Every write validates `request.auth != null`, `request.auth.token.email_verified == true`, `isValidId()`, and strict field size limits.

## Red-Team Verification Payloads
1. Student self-elevating `role: "admin"` on `users/{uid}` create -> DENIED.
2. Student updating own `role` to `"teacher"` on `users/{uid}` update -> DENIED.
3. Unverified email spoofing admin email -> DENIED (`email_verified == true` required).
4. Student reading another student's `users/{otherUid}` PII -> DENIED.
5. Student writing an `attendance` record -> DENIED.
6. Student modifying a `grades` entry -> DENIED.
7. Student reading unpublished grade (`published: false`) -> DENIED.
8. Non-participant reading a private `conversations/{threadId}` -> DENIED.
9. Student reading another student's `complaints/{id}` -> DENIED.
10. Modifying or deleting an `auditLogs/{id}` entry -> DENIED.
11. Injecting oversized >1KB document ID -> DENIED (`isValidId()`).
12. Ghost/shadow field injection on `users/{uid}` update -> DENIED (`affectedKeys().hasOnly(...)`).
