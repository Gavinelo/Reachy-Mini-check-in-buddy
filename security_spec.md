# Security Specification: Reachy Mini Daily Check-In Buddy

## 1. Data Invariants
- A mood log must belong to a registered user (`userId`).
- A mood log must have a valid mood (`happy`, `neutral`, `sad`, `stressed`).
- A mood log's date must be the exact server time of creation.
- Once created, a mood log cannot be modified or deleted by the user (integrity of history).

## 2. The "Dirty Dozen" Payloads (Testing Denials)

1. **Identity Spoofing**: User A trying to create a log for User B.
   - Payload: `{ "userId": "userB", "mood": "happy", ... }`
2. **Identity Spoofing (Read)**: User A trying to list User B's logs.
3. **Identity Spoofing (Get)**: User A trying to get User B's specific log ID.
4. **Invalid Enum**: Creating a log with `mood: "elated"`.
5. **Ghost Field Injection**: Adding `isVerified: true` to the log payload.
6. **Future Dating**: Setting `date` to a future timestamp instead of `request.time`.
7. **Bypassing Server Timestamp**: Sending a hardcoded string for date.
8. **Resource Poisoning**: Sending a 1MB string for the `response` field.
9. **Update Attack**: User trying to change a "sad" mood to "happy" in history.
10. **Delete Attack**: User trying to hide a "stressed" period by deleting logs.
11. **Unauthenticated Write**: Trying to post a log without a token.
12. **Insecure Path Variables**: Injecting a long junk string as a document ID during a get request.

## 3. Test Runner
(See `firestore.rules.test.ts` for implementation details)
