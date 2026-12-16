# Subzero Copilot pack

## Set up (once)
1. Copy the `.github` folder into the root of the revamp repo.
2. In `.github/copilot-instructions.md`, replace `PASTE_FIGMA_LIBRARY_URL` with your Figma library file link (the working file, not the Community copy).
3. Create a branch: `git checkout -b docs-pilot`.
4. In VS Code, open Copilot Chat in Agent mode, pick a Claude model, and check that the Figma MCP server is connected.

## Run, one at a time
| Order | Type in chat | What you get | Before moving on |
| --- | --- | --- | --- |
| 1 | `/subzero-discovery` | A report. No code changes. | Settle the conflicts and questions it lists. |
| 2 | `/subzero-foundations` | Verified tokens, type styles and a mismatch report | Check the mismatch report. |
| 3 | `/subzero-button-page` | The Button page on a preview link | Review it as a designer and as a developer. |

Bring the discovery report and the Button preview link back to Claude (the chat) for review.
The update skill comes after the Button page is approved, so it can copy a pattern that works.

## Before you push
The Vercel site is public. Confirm you are allowed to publish the library's specs and assets there, or turn on Vercel deployment protection.
