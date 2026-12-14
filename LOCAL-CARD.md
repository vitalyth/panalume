# Selected lights card: local maintenance

This checkout tracks the upstream `leacho73/panalume` project in `origin` and
keeps the custom card on the `custom/selected-lights` branch. It is a local Git
branch, not a GitHub fork.

The Home Assistant add-on remains registered with its original upstream
repository and can receive its normal updates. The running 0.44.1 image is a
locally rebuilt image containing the card. The original image is retained on
the VM as `local/panalume-stock:0.44.1` and a copy of the add-on data from before
installation is under `/config/backups/panalume-selected-lights/`.

An upstream add-on update replaces the locally rebuilt image. The custom card
will be unavailable until it is rebuilt against the new version and deployed;
the dashboard configuration is separate and should be backed up before updates.
Do not claim the custom card survives upstream updates automatically.

To prepare (not deploy) an update, run `sh prepare-upstream-update.sh` on the
Mac. It fetches upstream `main`, rebases the custom commit, runs the selected
lights tests and builds the frontend. Resolve any conflicts and check behavior
before using the output. The source version in `panalume/config.yaml` must
match the add-on version that is installed before building a replacement image.
Rebuilding and deploying the replacement image requires a separate reviewed
step; this script deliberately does not restart or change Home Assistant.
