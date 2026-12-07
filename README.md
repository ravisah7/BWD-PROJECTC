# BWD-PROJECTC

## Hostel Dekho

Run `node dev-server.js` and open `http://127.0.0.1:3000` to see the Login
page. Enter a name and select Login to open the hostel website. The login
session lasts for the current browser tab and also gates the food menu. This is
a name-only entry screen, not password-based authentication. Opening `index.html`
directly without a login session redirects to the Login page.
Submitting the contact form
opens a draft email to the site owner in the visitor's default mail app. The
visitor must review and send the email; the website does not send or store it.
The separate [menu page](./menu.html) shows a sample vegetarian weekly menu,
including Rice + Dal with lunch each day.

## Hostel Photos

Every listing displays a representative Pexels stock photo. These images are
illustrative, not photos of the named properties, and require an internet
connection. The details dialog shows the same representative image.

## AI Hostel Finder

The AI assistant uses a Vercel serverless function at
`/api/hostel-assistant` and OpenRouter's Chat Completions API with its Auto
Router. In Vercel project settings, add `OPENROUTER_API_KEY` as an environment
variable, then redeploy. Never put the key in browser code or commit it to the
repository.

For local development, copy `.env.example` to `.env.local`, replace the
placeholders, and run `node dev-server.js` from the project root. The local
server loads `.env.local` first, then `.env` for any missing variables;
`.env.local` is ignored by Git. Open `http://127.0.0.1:3000`; Live Server and
directly opening `index.html` do not run the API function. OpenRouter
usage may consume account credits. For production, add the key to Vercel Environment
Variables and redeploy; the local file is not deployed.

The assistant sends the student's question, recent chat turns, and public hostel
listing details to OpenRouter and its selected model provider. Avoid entering
personal or sensitive information. Run the app through Vercel to use the assistant.
