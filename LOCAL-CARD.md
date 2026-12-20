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

An upstream add-on update can replace the custom image. Back up the dashboard
configuration before updating. Verify that the version in `panalume/config.yaml`
matches the installed add-on before building and deploying a replacement image.

The original 0.44.1 installation notes recorded the stock image as
`local/panalume-stock:0.44.1` and the add-on data backup under
`/config/backups/panalume-selected-lights/`. Verify that these backups still
exist before relying on them.
