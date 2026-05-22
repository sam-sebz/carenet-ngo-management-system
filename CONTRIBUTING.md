# Contributing to CareNet

Thank you for your interest in contributing to the **CareNet NGO Donation & Management System**! Contributions from the community help make this platform more secure, reliable, and functional.

By participating in this project, you agree to abide by our standards of professionalism and collaboration.

---

## How Can I Contribute?

### 1. Reporting Bugs
- Search the open issues to see if the bug has already been reported.
- If it hasn't, open a new issue. Include a clear title, a description of the issue, steps to reproduce it, and any relevant logs or screenshots.

### 2. Suggesting Enhancements
- Check existing feature requests to avoid duplicates.
- Open an issue describing the proposed enhancement:
  - What problem does it solve?
  - What is the proposed solution?
  - What are the alternative approaches (if any)?

### 3. Submitting Code Changes
We follow standard GitHub Flow:
1. **Fork** the repository and clone your fork locally.
2. Create a new descriptive **feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   # OR for bug fixes
   git checkout -b bugfix/your-fix-name
   ```
3. Commit your changes using descriptive commit messages (see [Commit Standards](#commit-standards) below).
4. Run testing checks (both frontend build and backend tests).
5. Push your branch to your GitHub fork:
   ```bash
   git push origin feature/your-feature-name
   ```
6. Open a **Pull Request (PR)** against our `main` branch.

---

## Local Development Workflow

Refer to the root [README.md](README.md) for environment setup.

### Backend Checklist
- Format code using `black` or your preferred PEP 8 formatter.
- Ensure all tests pass by running:
  ```bash
  python backend/test_api.py
  ```
- Do not commit your local SQLite databases (`ngo_donation.db` or `test_ngo_donation.db`).

### Frontend Checklist
- Run code formatting and lint checks using ESLint:
  ```bash
  npm run lint
  ```
- Ensure the production bundler completes successfully:
  ```bash
  npm run build
  ```

---

## Commit Standards

Keep commits concise and clean. We recommend using the **Conventional Commits** format:
- `feat: <description>` for a new feature.
- `fix: <description>` for a bug fix.
- `docs: <description>` for documentation updates.
- `style: <description>` for linting/formatting changes.
- `refactor: <description>` for code restructuring that doesn't change behavior.
- `test: <description>` for adding/refactoring tests.

*Example:* `feat: add volunteer certificate download capability`

---

## Pull Request Guidelines
- Provide a clear explanation of what the PR accomplishes.
- Link the PR to the relevant issue it addresses (e.g., `Closes #42`).
- Make sure your branch is up-to-date with the main repository before submitting.
- Avoid large, monolithic PRs. Keep them focused and incremental.
