#!/bin/bash
set -euo pipefail
# Only disposable CI job sources are changed; Ubuntu signatures remain required.
node --test infrastructure/gitea/ubuntu-mirror.test.mjs
node infrastructure/gitea/ubuntu-mirror.mjs --apply-job-sources
opts=(-o Acquire::http::Timeout=30 -o Acquire::https::Timeout=30 -o Acquire::Retries=1)
timeout 240 apt-get "${opts[@]}" -o APT::Update::Error-Mode=any update -qq
DEBIAN_FRONTEND=noninteractive timeout 360 apt-get "${opts[@]}" install -y --no-install-recommends nginx
nginx -v
