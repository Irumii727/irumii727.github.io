# maimai auto-update setup (once, about 3 minutes)

A GitHub Action opens maimai DX NET five times a day and copies my rating, play count, Best 50 and photo album to the site. SEGA has no public API for this. Instead of a password it uses SEGA's "stay logged in" cookie, called `clal`, so it works with Facebook, X, LINE or SEGA ID logins.

Do this on a computer, in Chrome, Edge or Brave.

1. Open an **Incognito / private window** and sign in at https://maimaidx-eng.com the usual way. Keep SEGA's stay-logged-in box ticked.
2. In the same window, open https://lng-tgk-aime-gw.am-all.net/common_auth/js/agree.js (a page of plain code, that's normal).
3. Press **F12**, open the **Application** tab, then **Cookies → https://lng-tgk-aime-gw.am-all.net** on the left. Click `clal` and copy its **value**.
4. On GitHub, open the repo's **Settings → Secrets and variables → Actions → New repository secret**. Name: `SEGA_CLAL`. Paste the value and save.
5. Close the private window. **Don't press Logout**, because that cancels the cookie.
6. Open **Actions → Refresh maimai scores → Run workflow**. A green check means it worked, and the site updates a few minutes later.

**Treat the cookie like a password.** Anyone who has it can open the maimai account. Don't put it in a file, a chat or a screenshot. GitHub encrypts secrets and hides them in logs.

## Good to know

- maimai DX NET allows one open session at a time, so you may be asked to reload or sign in again in your own browser after an update.
- If updates stop and GitHub emails you about a failed run, repeat the steps to get a new cookie.
- It only reads pages. It is unofficial, so SEGA can change the site and break it. If that happens, the site keeps the last good numbers.
- **Every new photo in your maimai DX NET album goes public**, including the people in it. DX NET only keeps the latest 10, so the site saves its own copy. It starts from the date in `autoPhotosFrom` in `js/config.js`. To take one down, add its id (the file name in `photos/` on the `maimai-data` branch) to `hidePhotos` there. The next run removes it, but a copy stays in the branch's Git history. Set `autoPhotosFrom` to a far-off date like `2099-01-01` to stop photos and keep only the scores.
- To turn it off, delete the secret.

The song names, chart constants and jackets come from [otoge-db](https://github.com/zvuc/otoge-db).
