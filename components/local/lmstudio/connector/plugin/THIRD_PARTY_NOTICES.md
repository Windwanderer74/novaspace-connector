<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
# Third-party notices

The original SDK runtime remains a separately pinned npm dependency, `@lmstudio/sdk` 1.5.0. Its distribution and transitive dependencies retain their original terms. This package does not redistribute the installed SDK directory. See the runtime `package-lock.json` for the exact packages.

`plugin.cjs` includes code from the pinned MCP client dependency tree. Their license files, including the licenses of bundled transitive modules, are in `third-party/` and the lockfile is in `build/context-build-deps/`. `plugin.cjs.LEGAL.txt` includes the notices emitted by esbuild for the embedded source.

`source/textPassages.cjs` bundles parse5 7.3.0 (MIT) and entities 6.0.1 (BSD-2-Clause). Their unmodified license texts are in `third-party/`, and the corresponding lockfile is in `build/work-lm24/`. esbuild 0.28.0 (MIT) is a build tool, not a component of either plugin runtime file.

The pkce-challenge notice retains the year supplied by upstream. One trailing space was removed from its copyright line.

The MCP client and core carry their upstream transition notice covering MIT and Apache-2.0 contributions. See the [original license terms](../../../../../LICENSES/LicenseRef-MCP-Transition.txt). Both files match that notice byte for byte. The SDK and build dependencies are fetched separately from the npm registry.
