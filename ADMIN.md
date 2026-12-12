# Showroom admin

Open **Staff sign-in** in the website footer or go to `/admin` on the published domain.

## Owner setup in Lovable Cloud

1. In the connected project, check **Users** and the **user_roles** table. Confirm the owner’s account ID has the `admin` role. If no account exists, create the owner privately through the project’s authentication controls. Set a unique password through that service.
2. The repository’s initial database migration assigns the first new user the admin role when there is no owner. Keep public signup disabled and have Lovable replace automatic first-user assignment with explicit role grants. Review any existing admin and staff assignments before using real customer data.
3. Confirm the `media` bucket serves public showroom images and restricts uploads to authorized staff. The repository defines storage policies, but the bucket itself is managed in the connected service. Upload only images suitable for public access, including images on draft listings.

The dashboard uses the project’s email and password authentication. Both existing roles can manage the catalog, settings and inquiries under the project’s database policies. The dashboard does not create users or assign roles.

## Daily use

- **Inventory** lets you create a draft, add photos and select the cover using the arrows. Choose Available to publish. Draft hides a listing. Sold and Reserved keep it visible with a status label.
- **Categories** lets you add a category, choose its cover and adjust display order. A lower number sorts earlier. Choose a unique URL name for Arabic titles.
- **Inquiries** collects messages, viewing requests, offers and repair bookings. Select a row to update the status, add private notes or contact the customer. WhatsApp opens a draft for review.
- **Settings** controls contact information, hours, HTTPS links and showroom text. Enter the WhatsApp number with its country code.
- **Sign out** when leaving a shared device.
