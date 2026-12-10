const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
test('PR validation stays required and uses a separate cancellable validation lane',()=>{
 const s=fs.readFileSync('.gitea/workflows/pull-request-checks.yml','utf8');
 assert.match(s,/name: Pull request checks/);assert.match(s,/pull_request:/);assert.match(s,/  verify:/);
 assert.match(s,/runs-on: inhouse-validation/);assert.match(s,/cancel-in-progress: true/);
 assert.match(s,/github\.event\.pull_request\.number \|\| github\.ref/);
 assert.match(s,/npm run build/);assert.match(s,/Test frontend/);
});
test('production deployment keeps main and manual triggers and cannot run on PR events',()=>{
 const s=fs.readFileSync('.gitea/workflows/deploy.yml','utf8');
 const triggers=s.split('jobs:')[0];assert.match(triggers,/workflow_dispatch:/);assert.match(triggers,/push:/);assert.match(triggers,/- main/);assert.doesNotMatch(triggers,/pull_request:/);
 assert.match(s,/runs-on: inhouse-linux/);assert.match(s,/PRODUCTION_DEPLOYMENT_ENABLED == 'true'/);assert.match(s,/static-web-apps-deploy@v1/);
 const inhouse=fs.readFileSync('.gitea/workflows/deploy-inhouse.yml','utf8');assert.match(inhouse,/cancel-in-progress: false/);assert.match(inhouse,/runs-on: inhouse-linux/);
});
