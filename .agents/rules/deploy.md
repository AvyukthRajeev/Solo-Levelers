# Solo Levelers — Workspace Rules

## Auto-Deploy After Every Change

After completing **any** code change in this project, always:

1. Run `npm run build` in `c:\Antigravity\SElF improvement`
2. If the build succeeds (exit code 0), immediately run `firebase deploy` in the same directory
3. Report the live Hosting URL to the user once deploy is complete

Do this automatically — **do not ask for permission** and **do not wait for the user to say "deploy"**.

If the build fails, report the TypeScript/Vite errors clearly and fix them before retrying the deploy.

## Project Info
- **Framework**: Vite + React + TypeScript
- **Hosting**: Firebase Hosting → https://solo-levelers.web.app
- **Build command**: `npm run build`
- **Deploy command**: `firebase deploy`
- **Working directory**: `c:\Antigravity\SElF improvement`
