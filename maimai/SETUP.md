# maimai auto-update setup (once, about 2 minutes)

A GitHub Action signs in to maimai DX NET five times a day and copies my rating, play count, Best 50 and photo album to the site. SEGA has no public API for this, so it needs a SEGA ID. This is the same way the Discord bots do it.

1. On GitHub, open the repo's **Settings → Secrets and variables → Actions**.
2. **New repository secret**, name `SEGA_ID`, value: your SEGA ID.
3. **New repository secret**, name `SEGA_PASSWORD`, value: your password.
4. Open **Actions → Refresh maimai scores → Run workflow**. A green check means it worked, and the site updates a few minutes later.

GitHub encrypts secrets and hides them in logs. Never put them in a file. If your SEGA password is one you use elsewhere, change it to its own password first.

## Good to know

- It signs in to the account like a browser, so you may have to log in to maimai DX NET again on your phone afterwards.
- It won't work if your account uses an authenticator code or signs in with Google, Facebook or another service instead of a SEGA ID and password.
- It only reads pages. It is unofficial, so SEGA can change the site and break it. If that happens, the site keeps the last good numbers.
- **Every new photo in your maimai DX NET album goes public**, including the people in it. DX NET only keeps the latest 10, so the site saves its own copy. It starts from the date in `autoPhotosFrom` in `js/config.js`. To take one down, add its id (the file name in `photos/` on the `maimai-data` branch) to `hidePhotos` there. The next run removes it, but a copy stays in the branch's Git history. Set `autoPhotosFrom` to a far-off date like `2099-01-01` to stop photos and keep only the scores.
- To turn it off, delete the two secrets.

The song names, chart constants and jackets come from [otoge-db](https://github.com/zvuc/otoge-db).
