# Showroom admin

Open **Staff sign-in** in the website footer or go to `/admin` on the published domain.

## Account setup in Lovable Cloud

The admin page offers **Sign in** and **Sign up**. Registration uses the project's existing server client. Check that the deployed application has a server-only `SUPABASE_SERVICE_ROLE_KEY`. Never expose this key to the browser or paste it into the signup form. If the server cannot verify the owner role, registration stays closed and existing users can still sign in.

### First owner

1. Check **Users** and **user_roles** in Lovable Cloud. If an admin already exists, skip first-owner setup. Review the existing role assignments before using real customer data.
2. Keep public registration disabled in the authentication provider during setup. The original database trigger gives the first new account the admin role whenever no admin exists. The form's setup code protects the website flow only. It cannot protect direct registrations at the provider.
3. Set the server secret `SHOWROOM_SETUP_CODE` to a private, randomly generated value of at least 32 characters. A password manager can generate it. Keep it separate from the account password. Apply the updated secrets to the deployment.
4. Open **/admin → Sign up**. Enter your own email, setup code and a password with at least 12 characters. Check the email carefully. The server treats the setup code as authorization to create a confirmed account without sending an email.
5. Sign in and check that the owner has the `admin` role in **user_roles**. Remove `SHOWROOM_SETUP_CODE` from the deployment. The form stops accepting it once an admin exists. If your database no longer has the first-account trigger, assign the verified owner role privately in Lovable Cloud.

You can also create the owner privately in Lovable Cloud and assign the `admin` role there without setting a setup code.

### Additional accounts

- Before enabling open email signups, have Lovable remove automatic first-user promotion and use explicit role grants. Otherwise, deleting the last admin could allow a stranger to become the next owner.
- Enable email registration and email verification in the authentication provider for staff self-registration. Allow the published site's exact `/admin` URL as a confirmation redirect. If registration stays disabled, provision additional accounts privately.
- Staff choose **Sign up**, enter their email and password, then follow the confirmation email when prompted. Registration alone grants no dashboard privileges.
- After checking the person's identity and confirmed email, the owner can add a **user_roles** row in Lovable Cloud with the account's user ID and the `staff` role. Reserve `admin` for owners. Both roles can manage inventory, inquiries and showroom settings. The user can then sign in or choose **Retry** on the access screen.

### Photo storage

Confirm the `media` bucket serves public showroom images and restricts uploads to authorized staff. Upload only images suitable for public access, including images on draft listings.

## Daily use

- **Inventory** lets you create a draft, add photos and select the cover using the arrows. Choose Available to publish. Draft hides a listing. Sold and Reserved keep it visible with a status label.
- **Categories** lets you add a category, choose its cover and adjust display order. A lower number sorts earlier. Choose a unique URL name for Arabic titles.
- **Inquiries** collects messages, viewing requests, offers and repair bookings. Select a row to update the status, add private notes or contact the customer. WhatsApp opens a draft for review.
- **Settings** controls contact information, hours, HTTPS links and showroom text. Enter the WhatsApp number with its country code.
- **Sign out** when leaving a shared device.
