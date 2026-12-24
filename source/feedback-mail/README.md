# Feedback mail

This Google Apps Script puts the messages from the panel's Feedback tab into the Gmail inbox of the person who owns the script. They arrive from **LD5K-GMC**, with the player's message first.

Its only permission is to add e-mails to that inbox. It cannot read, send or delete any mail, and the owner's address appears nowhere in the mod. It takes at most 60 messages an hour.

## Set it up (about 5 minutes)

1. **Make the project.** Open [script.google.com](https://script.google.com), signed in to the Gmail account that should get the messages. Press **New project**, click on "Untitled project" at the top and call it `LD5K-GMC feedback`.
2. **Paste the script.** Delete everything in the file `Code.gs` there and paste all of [Code.gs](Code.gs). Press Ctrl+S.
3. **Paste the settings.** Click the gear on the left (**Project Settings**) and tick **Show "appsscript.json" manifest file in editor**. Go back to the editor (**< >** on the left), open `appsscript.json`, replace everything in it with [appsscript.json](appsscript.json) and press Ctrl+S.
4. **Allow it and try it.** Open `Code.gs` again, check that **test** is chosen beside **Run**, and press **Run**. Google asks for the permission: press **Review permissions** and choose your account. If Google says that it has not verified the app, press **Advanced** and then **Go to LD5K-GMC feedback**; you see this because the script is your own. The only permission listed should be adding e-mails to your mailbox. Press **Allow**. A sample arrives in your inbox.
5. **Put it online.** Press **Deploy**, then **New deployment**. Click the gear beside **Select type** and choose **Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**, and press **Deploy**.
6. **Copy the Web app URL.** It looks like `https://script.google.com/macros/s/AKfy.../exec`. The long part between `/s/` and `/exec` is the `CODE` in `marks/res/scripts/client/lockdown_marks/feedback.py`.

## Change it later

After a change in the script, press **Deploy**, **Manage deployments**, the pencil, choose **New version** and press **Deploy**. The address stays the same. To stop all messages, choose **Archive** there.
