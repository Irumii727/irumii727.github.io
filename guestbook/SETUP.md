# Guestbook setup (once, about 5 minutes)

Visitors type a note on the site and press Send. No account needed. Notes land in a private Google Sheet, and only the ones you tick show up on the site.

1. Go to https://sheets.new and name the sheet `Irumii guestbook`.
2. Open **Extensions → Apps Script**. Delete what's there, paste all of [`Code.gs`](Code.gs), and save.
3. Pick `setup` in the function menu and click **Run**. Google asks for permission: choose your account. If it says the app isn't verified, that's because you just wrote it; click **Advanced → Go to (project name)**. It only asks for access to this one sheet.
4. Click **Deploy → New deployment → Web app** and set:
   - **Execute as:** Me
   - **Who has access:** Anyone (not "Anyone with Google account")
5. Copy the **Web app URL** (it ends in `/exec`) into `guestbookUrl` in `js/config.js`, then push.

To check it, open the URL in a private window. You should see `{"ok":true,"notes":[]}`.

## Approving notes

Open the sheet (the Google Sheets phone app works too) and tick **Show** on a row. It appears on the site the next time someone loads it. Untick to take it down, or delete the row.

## Changing the script later

Edit the code, then **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**. That keeps the same URL.
