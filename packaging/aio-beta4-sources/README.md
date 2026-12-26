<!-- SPDX-FileCopyrightText: 2026 Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# NovaSpace All-in-One · Windows Beta 4 · Ergänzende Quellen

Die sieben vollständigen ZIP-Dateien gehören zu den Release-Anhängen. Für die Windows-Installation genügt das Windows-Paket.

Dieser Arbeitszweig ermöglicht den Nachbau der Quellarchive mit Python ab 3.11 und curl. Er enthält die Lizenz- und Herkunftsnachweise, den ZIP-Verzeichnisaufbau sowie die unveränderten Teile, die nicht separat von den Projektseiten abgerufen werden. Die Dateien mit der Endung `.records` sind keine eigenständigen ZIPs. Sie enthalten die verbleibenden Bytes der Originalarchive in ihrer ursprünglichen Reihenfolge. Das Manifest enthält für jeden einzusetzenden Abschnitt Dateinamen, Byteposition, Länge und SHA-256 sowie den lokalen Dateinamen oder die geprüfte HTTPS-Quelle.

Beispiel für das erste Archiv aus diesem Verzeichnis

```sh
python3 -IB rebuild.py NovaSpace-B4-Systemquellen-01.zip ./out
```

Der Aufbau übernimmt nur passende Quelldateien. Er führt keine Programme aus den heruntergeladenen Archiven aus. Bei fehlenden oder geänderten Dateien bricht er ab. Für einen Offline-Abgleich kann mit `--original` der Pfad des bereits vorhandenen Original-ZIP angegeben werden. Die vollständigen Referenzwerte stehen auch in `Unterlagen/Technik/Ergaenzende-Quellen.txt` im Windows-Paket.

Die Lizenzangaben der einzelnen Projekte bleiben maßgeblich. Das Skript und diese Anleitung stehen unter AGPL-3.0-or-later.
