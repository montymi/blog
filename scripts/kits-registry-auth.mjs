// Signs npm in to the private kits registry during a Vercel build, so `npm ci` can fetch
// @montymi packages. Vercel gives each build an identity token; Google exchanges it for a
// read-only token that lasts an hour. No secret is stored anywhere.
// Outside Vercel this does nothing: sign in locally as the README says.
/* global fetch */
import { appendFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { URL } from 'node:url';

const REGISTRY = 'us-east4-npm.pkg.dev/montymi-kits/kits-npm/';
const PROVIDER =
  'projects/789070527660/locations/global/workloadIdentityPools/vercel/providers/montymi-team';
const READER = 'kits-reader@montymi-kits.iam.gserviceaccount.com';

async function post(url, body, bearer) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(bearer ? { authorization: `Bearer ${bearer}` } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`${new URL(url).host} answered ${response.status}: ${await response.text()}`);
  }
  return response.json();
}

if (!process.env.VERCEL) process.exit(0);

const identity = process.env.VERCEL_OIDC_TOKEN;
if (!identity) {
  process.stderr.write(
    'kits registry: this build has no VERCEL_OIDC_TOKEN. Turn on OIDC federation for the project.\n',
  );
  process.exit(1);
}

try {
  const federated = await post('https://sts.googleapis.com/v1/token', {
    audience: `//iam.googleapis.com/${PROVIDER}`,
    grantType: 'urn:ietf:params:oauth:grant-type:token-exchange',
    requestedTokenType: 'urn:ietf:params:oauth:token-type:access_token',
    scope: 'https://www.googleapis.com/auth/cloud-platform',
    subjectTokenType: 'urn:ietf:params:oauth:token-type:jwt',
    subjectToken: identity,
  });
  const reader = await post(
    `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${READER}:generateAccessToken`,
    { scope: ['https://www.googleapis.com/auth/cloud-platform'] },
    federated.access_token,
  );
  appendFileSync(join(homedir(), '.npmrc'), `//${REGISTRY}:_authToken=${reader.accessToken}\n`, {
    mode: 0o600,
  });
  process.stdout.write('kits registry: signed in, read-only, for one hour\n');
} catch (error) {
  process.stderr.write(`kits registry: sign-in failed. ${error.message}\n`);
  process.exit(1);
}
