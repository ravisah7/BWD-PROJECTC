# BWD-PROJECTC

## Hostel Dekho

Open `index.html` directly for a static preview. WhatsApp enquiry notifications
require deploying the project to Vercel and configuring the API environment
variables below.

## WhatsApp enquiry notifications

The contact form calls the Vercel function at `/api/whatsapp-notify`. Create and
get approval for a WhatsApp Business **Utility** template with this body:

```text
New website enquiry for Hostel Dekho.
Name: {{1}}
Email: {{2}}
Message: {{3}}
```

In Vercel Project Settings, add these environment variables. Keep the access
token secret; never put it in browser code or commit it to the repository.

- `WHATSAPP_ACCESS_TOKEN`
- `WHATSAPP_API_VERSION` (for example, the current `vXX.0` version supported by Meta)
- `WHATSAPP_PHONE_NUMBER_ID`
- `WHATSAPP_RECIPIENT_NUMBER` (the site owner's WhatsApp number, country code included)
- `WHATSAPP_TEMPLATE_NAME` (the approved template name)
- `WHATSAPP_TEMPLATE_LANGUAGE` (for example, `en_US`)

Redeploy after configuring the variables. Notifications cannot be sent until
the template is approved and the recipient has opted in to receive them.
