# BWD-PROJECTC

## Hostel Dekho

Run `node dev-server.js` and open `http://127.0.0.1:3000` for the full website.
Opening `index.html` directly gives a static preview without the server-side APIs.
Submitting the contact form
opens a draft email to the site owner in the visitor's default mail app. The
visitor must review and send the email; the website does not send or store it.
The separate [menu page](./menu.html) shows a sample vegetarian weekly menu,
including Rice + Dal with lunch each day.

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

## Local password accounts and email verification

Creating an account asks for a password and sends a one-time code to the
provided Gmail address. The account is saved only after the code is verified.
The password is never saved as plain text: it is hashed with Node.js scrypt.
Later sign-ins use the Gmail address and password; signing in with an email code
remains available as an alternative. No Google OAuth client ID is needed.

Local development uses the Git-ignored `data/users.json` file unless
`DATABASE_URL` is configured. Production uses PostgreSQL through
`DATABASE_URL`; the `hostel_dekho_users` table is created automatically on the
first account request. The `hostel_dekho_otp_limits` table is also created
automatically to enforce email-code request limits across serverless instances.
Vercel's serverless filesystem is not used for account storage. The database
role must be allowed to create tables. Local accounts in `data/users.json` are
not copied to the hosted database.

For Vercel, add a PostgreSQL integration from the
[Vercel Marketplace](https://vercel.com/docs/postgres) (for example,
[Neon](https://vercel.com/marketplace/neon)), then set `DATABASE_URL` to the
provider's pooled connection string in the Vercel project environment variables.
Also set `AUTH_SESSION_SECRET` to
a random secret of at least 32 characters and configure the SMTP variables
below for the sending Gmail account. Redeploy after setting the variables.
For local Gmail SMTP, enable 2-Step Verification on the sending Google account
and create a Google App Password. Add these settings from `.env.example` to
`.env.local` (create it from the example only if it does not already exist), then set
`SMTP_USER` to that account, `SMTP_PASS` to its App Password, and `SMTP_FROM` to
an allowed sender. Spaces in the 16-character App Password are removed automatically.
The default SMTP host and port are Gmail's SSL settings.
Never use your regular Gmail password or commit `.env.local`.

The local server generates a session-signing secret automatically. Start local
development with `node dev-server.js` and open `http://127.0.0.1:3000`.
