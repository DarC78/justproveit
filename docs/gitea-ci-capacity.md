# In-house PR validation lane

User requested on 10 December 2026: improve in-house capacity for five coding agents without switching to paid GitHub execution.

The required `Pull request checks / verify (pull_request)` retains its existing frontend test suite, production build and hosting checks. It runs on `inhouse-validation`. Repository/workflow/PR-scoped concurrency cancels superseded validation revisions. No required check is removed from branch protection.

`deploy.yml` runs on main pushes and explicit dispatch, not on pull-request events. This removes the duplicate PR test/deployment path; its previous PR-close job is unnecessary because this workflow no longer creates PR deployments. `deploy-inhouse.yml` retains its main release path and non-cancelling concurrency setting. Both deployment paths stay on the existing single-slot `inhouse-linux` runner, separate from validation.

Each validation worker has a separate Docker daemon and storage volume and accepts only one job at a time. Do not increase concurrency on a shared daemon with fixed-port services. Backend capacity configuration and operator instructions are in `LaunchingStack/infrastructure/gitea/runner/CAPACITY.md`.

After this change merges, existing feature branches must incorporate main to inherit the routing. `proveitweb-live` is excluded; its GitHub source and deployment workflows remain unchanged. GitHub backup synchronization for this repository is also unchanged.

Roll back by restoring the validation label through a protected PR before retiring a worker; do not disable required checks or cancel production/operational runs to clear queues.
