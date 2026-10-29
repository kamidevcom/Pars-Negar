# Admin submissions panel

The admin panel is available at `/admin`. It uses a single administrator password and signed, HTTP-only session cookies. Requests, internal notes, and catalog data are only returned by the authenticated admin API. Request operations live at `/admin`; service and package catalog management lives at `/admin/catalog`.

## Required server environment

- `ADMIN_PASSWORD`: a unique password of at least 16 characters for the panel.
- `ADMIN_SESSION_SECRET`: at least 32 random characters used to sign sessions and hash login rate-limit keys.
- `DATABASE_URL`: the Neon connection string for the `pars_negar` database.

Generate a session secret locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`. Configure all three values in the local server environment and in the production hosting provider. Never commit the values.

The request panel supports listing and filtering submissions, pagination, status changes, and private internal notes. Statuses are `new`, `in_progress`, `completed`, and `cancelled`. Login attempts are limited per client address using the database rate-limit table.

The catalog panel supports creating and editing services and packages, editing their display order and relationships, previewing their public pages, and publishing or unpublishing them. Apply `db/migrations/0003_service_package_catalog.sql` before using catalog management. Catalog writes run in a database transaction and invalidate the public catalog cache.

The `0002_admin_submissions.sql` migration has been applied to the production `pars_negar` database. For a fresh database, apply it after `0001_form_submissions.sql`.
