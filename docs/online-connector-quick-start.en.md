# NovaSpace Online Connector — English quick start

The Online Connector gives a connected client access to supported Nextcloud
operations under the permissions granted to each connection. This guide covers
the [public Online Connector source](../components/online/connector/README.md)
only. It does not cover the separate MCP pilot download or the native Nextcloud
apps. The [license for this component](../components/online/connector/LICENSE)
is AGPL-3.0-or-later. See the [third-party notices](../components/online/connector/THIRD_PARTY_NOTICES.md)
for included dependencies.

## Build and verify locally

From a checkout of this repository, use Linux with Node.js 24 and its matching
npm. The [build guide](../components/online/connector/BUILD.md) lists the
verified toolchain, Python requirements and hosting limits. From the repository
root, run:

```sh
cd components/online/connector
npm run install:ci
npm run lint
npm run test:unit
npm run check:browser
npm run build
npm run test:built
```

The install step uses the lockfile. The tests use synthetic inputs and mocked
responses. The last step exercises the built worker locally without a production
account. This verifies the public source; it does not deploy the connector.
See also the [pre-release static analysis procedure](online-connector-static-analysis.md).

## Use an authorized connection

On an installation you are authorized to use, open the landing page and follow
the setup instructions. An MCP client uses the installation's `/deck-mcp`
endpoint. After connection, list the exposed tools in the client before using
them: the available functions depend on the granted permissions. The
[interface reference](online-connector-interface.md) specifies request and
response formats and gives examples with synthetic data.

The public source checkout has no working credentials or production hosting
configuration. Hosting depends on a trusted identity service. Review the build
guide's authentication notes before exposing an installation to users.

## Report a problem or contribute in English

English is welcome in [GitHub Issues](https://github.com/Windwanderer74/novaspace-connector/issues)
for ordinary bugs and feature requests, and in pull requests and code-review
comments. Include the Online Connector version or commit, the expected and
actual behavior, and steps to reproduce the issue using synthetic data. Remove
credentials and personal data from logs and screenshots.

Report potential security vulnerabilities **privately** via the procedure in
[SECURITY.md](../SECURITY.md). See the [contribution guide](../CONTRIBUTING.md)
for what to test and include with a change.
