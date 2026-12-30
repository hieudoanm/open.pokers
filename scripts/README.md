# scripts

Helper scripts for `open.pokers`. Run from the repository root unless noted otherwise.

## `ci.sh`

Local reproduction of the quality jobs in ci-cli, ci-landing and.

## `install-local.sh`

Build pokers from source and install the CLI to ~/.local/bin.

## `install.sh`

Download and install the prebuilt artifacts from the latest GitHub Release (`curl | sh`-style installer).

## `release.sh`

Dispatch the CI / Release workflow for a tag (default: latest).
