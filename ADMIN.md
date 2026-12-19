# Showroom admin

Go to /admin on the published website or choose Staff sign-in in the footer.

The owner account is provisioned privately in Cloudflare D1. No email confirmation or external authentication service is required. Use a unique password and never commit credentials.

Additional staff can register with a password of at least 12 characters. The owner must approve staff in the Accounts panel before they can access the dashboard. Signed-in staff cannot approve other users.

Photos are uploaded to the private Cloudflare R2 bucket and served through the Worker. All catalog edits, categories, settings and inquiries are persisted in D1.

## Daily use

- **Inventory** lets you create a draft, add photos and select the cover using the arrows. Choose Available to publish. Draft hides a listing. Sold and Reserved keep it visible with a status label.
- **Categories** lets you add a category, choose its cover and adjust display order. A lower number sorts earlier. Choose a unique URL name for Arabic titles.
- **Inquiries** collects messages, viewing requests, offers and repair bookings. Select a row to update the status, add private notes or contact the customer. WhatsApp opens a draft for review.
- **Settings** controls contact information, hours, HTTPS links and showroom text. Enter the WhatsApp number with its country code.
- **Sign out** when leaving a shared device.
