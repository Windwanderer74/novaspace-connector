<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# Set up NovaSpace All-in-One for Windows · Beta 4

[Deutsch](aio-beta4-windows.de.md) · [Download overview](downloads.en.md) · [Release notes and sources](https://github.com/Windwanderer74/novaspace-connector/releases/tag/aio-v0.11.16-beta.4)

**You need Docker Desktop on Windows 11 x64.** NovaSpace checks for Docker. Install Docker separately before setting up NovaSpace. Files, projects, Office and search work without LM Studio.

> This unsigned beta supports new installations through **5 February 2027**. Use an isolated Docker environment and disposable test data. A different folder alone does not protect an existing installation. Backup restoration has yet to be verified.

## 1. Start Docker Desktop

If Docker Desktop is already running with Linux containers, go to step 2.

1. If Docker Desktop is missing, follow [Docker’s official Windows installation guide](https://docs.docker.com/desktop/setup/install/windows-install/). Choose **Windows x86_64** and keep the default installation folder.
2. Open **Docker Desktop** from the Windows Start menu. Wait until Docker is running. Leave it running while you use NovaSpace.

## 2. Extract the Windows ZIP

Download only the [**Windows ZIP · 935.86 MB**](https://github.com/Windwanderer74/novaspace-connector/releases/download/aio-v0.11.16-beta.4/NovaSpace-Lokal-11-R16-Beta4-Windows-x64.zip). Compare its SHA-256 digest with the [checksum list](https://github.com/Windwanderer74/novaspace-connector/releases/download/aio-v0.11.16-beta.4/NovaSpace-Lokal-11-R16-Beta4-SHA256SUMS.txt). In File Explorer, choose **Extract All** and use a permanent local folder on NTFS. Keep the `Pakete` folder next to the EXE and leave the archives inside it intact.

Open `Start.html` for the full instructions. On first launch, NovaSpace downloads Collabora CODE from GitHub if needed (about 285 MB). Docker needs at least 8 GiB free after importing the base images.

## 3. Set up NovaSpace

1. Open `NovaSpace-Lokal-11-R16-Beta4.exe`. If an existing installation appears unexpectedly, stop here and check which installation it is.
2. Choose your language and a name for your work account. Select **Set up and start**.
3. Compare the local certificate authority’s name and full fingerprint in the installer with those in the Windows dialog. Confirm only if both match exactly.
4. Leave the window open until **NovaSpace is ready** appears. Office and search may take a few minutes on first launch. The local sign-in page then opens in your browser.

## 4. Choose the right account

- **Work account** — Use the name you chose for files, projects and AI connections. Select **Show password** for the initial password.
- **Administration** — Select **Show admin password** in the installer. You’ll see `nsadmin` on the left and the initial password on the right for up to 90 seconds. Sign out of your work account in the browser before selecting **Manage**. Sign in as `nsadmin`.

## If the Docker check stops setup

- **Docker Desktop was not found.** Check whether Docker Desktop is installed. This beta looks in the two default installation folders.
- **Docker Desktop does not respond.** Wait for Docker to start. Check that Linux containers for AMD64 and the local `desktop-linux` context are active.
- **Compose was not detected.** This beta requires Docker Compose version 2 or later.

Then reopen the same EXE from the same Windows account. If the installer finds a saved setup, check that it shows your own work account before continuing.
