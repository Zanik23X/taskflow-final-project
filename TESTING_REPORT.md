# Testing Report

## Test Cases

1. User model rejects passwords shorter than six characters.
2. User model hashes saved passwords and verifies bcrypt comparisons.
3. `normalizeTagName` trims, lowercases, and collapses whitespace.
4. `isProjectMember` accepts both project owners and members.
5. Register endpoint creates a user and returns a JWT.
6. Login endpoint rejects invalid credentials.
7. Protected project route rejects anonymous requests.
8. Project endpoint creates searchable projects and many-to-many tags.
9. Task endpoint creates and updates tasks only within authorized projects.
10. Upload endpoint stores avatar metadata and links it to the user.
11. React `ProjectForm` submits project fields and comma-separated tags.
12. React `Nav` renders guest auth links.

## Expected Command

```bash
npm test
```

Latest local run in this workspace:

- Backend: 2 suites passed, 10 tests passed.
- Frontend: 2 suites passed, 2 tests passed.
- Command used: `npm test`

Add a screenshot of that passing Jest output for the final submission package.
