# Loan calculator customization

The `custom/loans` branch adds a calculator to Actual without changing
authentication or budget data. Calculations are estimates using a nominal
annual rate divided by the number of payments per year; they exclude fees and
other lender-specific rules.

## Test before deployment

1. Build an image from this branch using `sync-server.Dockerfile`, on a machine
   with enough memory and disk space. Run the calculator tests and the upstream
   typecheck and build. Do not deploy a failed build.
2. Start a separate staging instance with a consistent copy of the budget
   data, on a separate port. Do not mount the production data directory.
3. Use a staging OAuth client and callback URL where necessary. Test sign-in,
   sign-out, callback handling, opening and syncing the copied budget, and the
   calculator on desktop and mobile. Do not connect staging to production
   accounts or services that can change live data.
4. Before upgrading production, stop writes and take a consistent, restorable
   backup of the complete data directory. Record the running image's immutable
   digest or image ID, configuration, and OAuth settings. Test restoring the
   backup. Only then deploy the tested image with the existing URL and OAuth
   configuration.

## Rollback

Stop the new service and restore the recorded previous image and configuration.
If the upgrade changed the database format and the old image cannot use it,
restore the complete pre-upgrade data backup before starting the old image.
Restoring that backup loses changes made after it was taken. Verify OAuth login
and budget sync after rollback.

## Upstream updates

Review new upstream releases, merge a release into `custom/loans`, resolve any
conflicts, and repeat the staging procedure. No automatic update, merge, or
deployment has been configured.
