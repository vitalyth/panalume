# Maintaining the Panalume fork

Keep local changes on `main` in `vitalyth/panalume`. The selected lights, oven,
camera events and screensaver customizations are maintained together here.

Run `sh prepare-upstream-update.sh` from a clean checkout of `main` when you
want to merge changes from `leacho73/panalume`. The script merges the upstream
main branch into local main, installs dependencies, runs the app tests and
builds the frontend. It does not push changes or deploy to Home Assistant.

If Git reports conflicts, resolve them and complete the merge before running
the script again. Use `git merge --abort` to cancel an unfinished merge.

## Home Assistant

For a new installation, run `sh package-custom.sh` and follow the
[installation guide](portable/INSTALL-he.md). The ZIP includes the built
app and server. Back up the current dashboard separately with Layout → Export.
For subsequent app updates, increment the custom version in
`panalume/config.yaml` before packaging. Keep the same folder and slug.

For older installations that replaced the upstream image in place, an upstream update can replace the custom image. Back up the dashboard
configuration before updating. Verify that the version in `panalume/config.yaml`
matches the installed add-on before building and deploying a replacement image.

The original 0.44.1 installation notes recorded the stock image as
`local/panalume-stock:0.44.1` and the add-on data backup under
`/config/backups/panalume-selected-lights/`. Verify that these backups still
exist before relying on them.

## Rebuilding from the saved 0.44.1 image

The optional `docker/Dockerfile.stock` uses the locally tagged stock add-on
as its base. It replaces the built frontend and server and reuses the base
image's runtime dependencies. For a different base version or changed
dependencies, use the full build in `panalume/Dockerfile`.

Run these commands from the repository root on a machine with the matching
stock image. The resulting tag is separate from the installed add-on.

```sh
(cd panalume/app && npm ci && node --test tests/*.test.js && npm run build)
docker build -f docker/Dockerfile.stock -t local/panalume-custom:0.44.1 panalume/app
```
