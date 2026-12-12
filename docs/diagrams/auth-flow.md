# Sign-up, verification and login

```mermaid
sequenceDiagram
    actor S as Student
    participant W as Website
    participant A as API
    participant D as Database

    S->>W: Register with name@university.edu.bd
    W->>A: POST /api/register
    A->>D: Save user (unverified) + SHA-256 of a random token, expires in 24 h
    A-->>S: Email with /verify-email?token=... (printed in the server terminal)
    S->>W: Log in
    W->>A: POST /api/login
    A-->>W: Signed session cookie (httpOnly, 7 days)
    Note over S,A: Logged in but unverified: can browse, cannot post, attend, join teams or report
    S->>W: Open the link (while logged in)
    W->>A: POST /api/verify-email { token }
    A->>D: Token matches this user and has not expired: mark verified, delete token
    A-->>W: Verified: every feature unlocked
```

Only academic emails (`.edu.bd`, `.ac.bd`) can register, and the link must be opened by the
logged-in owner of the account, so whoever verifies both controls the inbox and knows the
password. The session cookie is signed with HMAC-SHA256; the server ignores anything else the
browser says about who it is. Admins cannot sign up: they are created with
`npm run admin:create`.
