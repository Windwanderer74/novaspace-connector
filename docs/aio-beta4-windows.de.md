<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# NovaSpace All-in-One für Windows · Beta 4 einrichten

[English](aio-beta4-windows.en.md) · [Zur Downloadübersicht](../README.md) · [Versionshinweise und Quellen](https://github.com/Windwanderer74/novaspace-connector/releases/tag/aio-v0.11.16-beta.4)

**Für die erste Einrichtung auf Windows 11 x64 brauchst du Docker Desktop.** NovaSpace prüft, ob Docker verfügbar ist. Du installierst Docker separat. Für Dateien, Projekte, Office und Suche brauchst du kein LM Studio.

> Diese unsignierte Beta ist für Neuinstallationen bis einschließlich **5. Februar 2027** vorgesehen. Nutze eine separate Docker-Umgebung und nur entbehrliche Testdaten. Ein anderer Ordner allein schützt eine vorhandene Installation nicht. Die Wiederherstellung wurde noch nicht geprüft.

## 1. Docker Desktop starten

Wenn Docker Desktop bereits mit Linux-Containern läuft, geh zu Schritt 2.

1. Fehlt Docker Desktop, öffne die [offizielle Windows-Anleitung von Docker](https://docs.docker.com/desktop/setup/install/windows-install/). Wähle die Version für **Windows x86_64** und behalte den Standardordner bei.
2. Öffne **Docker Desktop** über das Windows-Startmenü. Warte, bis Docker läuft. Lass es während der Nutzung von NovaSpace geöffnet.

## 2. Windows-ZIP entpacken

Lade nur die [**Windows-ZIP · 935,86 MB**](https://github.com/Windwanderer74/novaspace-connector/releases/download/aio-v0.11.16-beta.4/NovaSpace-Lokal-11-R16-Beta4-Windows-x64.zip) herunter. Vergleiche die SHA-256-Prüfsumme mit der [Prüfsummenliste](https://github.com/Windwanderer74/novaspace-connector/releases/download/aio-v0.11.16-beta.4/NovaSpace-Lokal-11-R16-Beta4-SHA256SUMS.txt). Wähle im Explorer **Alle extrahieren** und verwende einen festen lokalen Ordner auf NTFS. Lass den Ordner `Pakete` neben der EXE und die Archive darin geschlossen.

Öffne `Start.html` für die ausführliche Anleitung. Beim ersten Start lädt NovaSpace bei Bedarf Collabora CODE von GitHub nach (rund 285 MB). Nach dem Import der Basisimages müssen in Docker noch mindestens 8 GiB frei sein.

## 3. NovaSpace einrichten

1. Öffne `NovaSpace-Lokal-11-R16-Beta4.exe`. Falls unerwartet eine vorhandene Einrichtung erscheint, halte hier an und prüfe den Bestand.
2. Wähle die Sprache und einen Namen für dein Arbeitskonto. Klicke auf **Einrichten und starten**.
3. Vergleiche den Namen und den vollständigen Fingerabdruck der lokalen Zertifizierungsstelle im Installer und im Windows-Dialog. Bestätige nur, wenn beide Angaben exakt übereinstimmen.
4. Lass das Fenster offen, bis **NovaSpace ist bereit** erscheint. Office und Suche können beim ersten Start einige Minuten brauchen. Danach öffnet sich die lokale Anmeldung im Browser.

## 4. Das passende Konto wählen

- **Arbeitskonto** — Für Dateien, Projekte und KI-Verbindungen verwendest du den gewählten Kontonamen. **Passwort zeigen** zeigt das Erstpasswort.
- **Verwaltung** — Klicke im Installer auf **Adminpasswort zeigen**. Links steht `nsadmin`, rechts erscheint für bis zu 90 Sekunden das Erstpasswort. Melde dein Arbeitskonto im Browser ab, bevor du **Verwaltung** öffnest. Melde dich dort mit `nsadmin` an.

## Wenn die Docker-Prüfung stoppt

- **Docker Desktop wurde nicht gefunden.** Prüfe zuerst, ob Docker Desktop installiert ist. Die Beta sucht in den beiden Standardordnern.
- **Docker Desktop antwortet nicht.** Warte, bis Docker läuft. Prüfe, ob Linux-Container für AMD64 und der lokale Kontext `desktop-linux` aktiv sind.
- **Compose wurde nicht erkannt.** Die Beta benötigt Docker Compose ab Version 2.

Öffne danach dieselbe EXE im selben Windows-Konto erneut. Bei einer gespeicherten Einrichtung prüfe vor dem Fortsetzen, ob das angezeigte Arbeitskonto stimmt.
