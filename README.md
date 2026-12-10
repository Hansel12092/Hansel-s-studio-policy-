# Hansel's Piano Studio

Two pages for families, served with GitHub Pages:

| Page | File | Link |
| --- | --- | --- |
| Studio policy | `index.html` | https://hansel12092.github.io/Hansel-s-studio-policy-/ |
| New student questionnaire | `questionnaire.html` | https://hansel12092.github.io/Hansel-s-studio-policy-/questionnaire.html |

## How families get the questionnaire

I don't have a family's email or phone number before the first lesson, so nothing is sent ahead of time.

1. At the first lesson, the parent scans the QR code (`questionnaire-qr.png`, printed or on my phone).
2. They fill in the form on their phone while the lesson is going on. It takes about 10 minutes, and answers stay saved on their phone if they stop partway.
3. Their answers, including their email and mobile number, arrive in the Sheet and my inbox. From then on I have their contact details.

The QR code opens the questionnaire link above. It only needs remaking if that link changes. Print it at least 3 cm wide.

## How the questionnaire works

1. A parent fills in `questionnaire.html`.
2. The page sends the answers to a Google Apps Script web app (`SCRIPT_URL` in the page).
3. The script (`apps-script/Code.gs`) adds a row to the **Responses** tab of the "Parent questionnaire" Google Sheet and emails Hansel. Replying to that email goes to the parent.

## Changing a question

Each answer is matched to a Sheet column by the field's `name` in `questionnaire.html`, which must match an entry in `FIELDS` in `apps-script/Code.gs`.

- **Add a question:** give it a `name`, then add that same name to the **end** of `FIELDS`.
- **Remove a question:** take it out of the page. Leave it in `FIELDS` so older answers keep their column.
- **Reword a question:** change the label only, not the `name`.

After any change to `Code.gs`, update the live script:

1. Open the Sheet, then **Extensions > Apps Script**.
2. Select everything in `Code.gs`, paste the new version, and save (Cmd+S).
3. **Deploy > Manage deployments**, click the pencil icon, set **Version** to **New version**, and click **Deploy**.
4. Check that **Execute as** is **Me** and **Who has access** is **Anyone**. The web app link stays the same.

Page changes go live a few minutes after pushing to `main`.
