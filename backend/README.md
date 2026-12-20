# Watch Store backend setup

Run `npm install` and `npm run dev` from this directory. Configure the following values in `.env` before using the related features:

New account passwords must contain at least 6 characters.

- `GMAIL_USER`, `GMAIL_APP_PASSWORD`: Gmail address and Google App Password used to email login OTPs. `SMTP_USER` and `SMTP_PASS` are also accepted. `SMTP_HOST` defaults to `smtp.gmail.com`; `SMTP_FROM` defaults to the Gmail address.
- `ADMIN_EMAIL`: email address that receives the initial admin role when registering. Set this before creating that account. Existing accounts can be promoted by changing their `role` to `admin` in MongoDB.
- `BANK_QR_URL`: optional VietQR Quick Link used directly for payment. The backend adds the order amount and transfer description to the QR. If unset, configure `BANK_ID`, `BANK_ACCOUNT`, and `BANK_ACCOUNT_NAME` to build the QR URL.

## User roles and access

New registrations receive the `user` role. The account matching `ADMIN_EMAIL` receives the `admin` role. The role is returned after OTP verification and is loaded from the database for each authenticated request.

User management requires a bearer token for an admin account:

- `GET /api/users`: list users.
- `PATCH /api/users/:id/role` with `{ "role": "admin" }`, `{ "role": "staff" }`, or `{ "role": "user" }`: change a user's role.
- `DELETE /api/users/:id`: delete a user.

Admins and staff can create, upload, and update products, as well as manage orders. Only admins can delete products or manage users. Public product reads remain available to everyone. Public registration cannot set a role.

Uploaded product images are saved in `uploads/` and served from `/uploads/<filename>`. The upload endpoint accepts JPEG, PNG, WebP, and GIF files up to 5 MB and requires an admin or staff token.

## Gmail OTP setup

Use a Gmail account with 2-Step Verification enabled. Create an App Password in that Google account, then put the Gmail address in `GMAIL_USER` and the 16-character App Password in `GMAIL_APP_PASSWORD` in `.env` (remove spaces if Google displays them). Do not use your normal Gmail password. Restart the backend after saving `.env`. Keep `.env` private and do not commit or share it.
