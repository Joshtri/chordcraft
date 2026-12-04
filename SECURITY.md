# Security policy

## Reporting a vulnerability

Please **don't** open a public issue for security problems.

Report them privately through GitHub: go to the repository's **Security** tab and choose **Report a vulnerability**. Include the steps to reproduce and what an attacker could do.

You can expect a first reply within a week. Once a fix is released we're happy to credit you, unless you'd rather stay anonymous.

## What's in scope

- The account API in `apps/site/functions` and `apps/site/server` (log in, sessions, password reset, admin page).
- The web app and desktop app in `apps/web`, including how files are opened and saved.

Songs are stored only on each person's device and never sent to the server, so the account API holds email addresses and password hashes only.
