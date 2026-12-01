# BWD-PROJECTC

## Hostel Dekho

Open `index.html` directly for a static preview. Submitting the contact form
opens a draft email to the site owner in the visitor's default mail app. The
visitor must review and send the email; the website does not send or store it.
The separate [menu page](./menu.html) shows a sample vegetarian weekly menu,
including Rice + Dal with lunch each day.

## AI Hostel Finder

The AI assistant uses a Vercel serverless function at
`/api/hostel-assistant` and the Google Gemini API. In Vercel project settings,
add `GEMINI_API_KEY` as an environment variable, then redeploy. Never put the
Gemini key in browser code or commit it to the repository.

The assistant sends the student's question, recent chat turns, and public hostel
listing details to Google Gemini. Avoid entering personal or sensitive
information. Directly opening `index.html` does not provide the API route; run
the app through Vercel to use the assistant.
