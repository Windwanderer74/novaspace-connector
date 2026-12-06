# Statische Prüfung vor größeren Online-Connector-Releases

Vor jeder geplanten größeren Produktionsveröffentlichung den konkreten
Release-Kandidaten mit Semgrep prüfen und die Ergebnisse sichten. Ändert sich
der Kandidat danach, die Prüfung für den neuen Commit wiederholen. Der
ESLint-Lauf bleibt davon unabhängig. Der Schritt dokumentiert die Praxis zu
[OpenSSF `static_analysis`](https://www.bestpractices.dev/en/criteria/0?details=true),
ersetzt aber weder einen Sicherheitsnachweis für das Gesamtprojekt noch eine
Release-Freigabe.

## Prüfumfang

Geprüft wird ausschließlich der öffentliche Quellstand unter
`components/online/connector`. Der Lauf umfasst TypeScript, JavaScript,
PHP und Python einschließlich Betriebshilfen. Er führt keine
Anwendung und keine Installationsskripte aus. Bash, Testdateien, Snapshots
und das separat geprüfte generierte Browser-Bundle sind ausgenommen.

Festgelegt sind Semgrep Community Edition **1.188.0** und die 185
ausgewählten Community-Regeln aus
[`8eb1ac1`](https://github.com/semgrep/semgrep-rules/tree/8eb1ac1eaf0926a8b0434a68552f74edcda40db4).
Das Skript prüft die Hashes des Regelarchivs, der erzeugten Regelkonfiguration
und der Quellen. Die Regeln werden aus dem Upstream-Archiv gelesen und nicht
im NovaSpace-Repository mitgeliefert.
[Semgrep Rules License](https://semgrep.dev/legal/rules-license/)

## Prüflauf

Von einem sauberen Git-Checkout des Release-Kandidaten aus dem Repository-Hauptverzeichnis ausführen.
Die Vorbereitung braucht Netzwerkzugriff für das Regelarchiv und die
Entwicklungswerkzeuge. Für die eigentliche Analyse sind weder ein Konto
noch Zugangsdaten, zusätzliche GitHub-Rechte oder ein Bericht-Upload nötig.
Unter Linux mit erlaubten User-Namespaces kann der Analysebefehl wie gezeigt
in einem eigenen Netzwerk-Namespace laufen.

```bash
git status --short --untracked-files=no
# Nur mit sauberem Stand fortfahren. Der ausgewählte Commit muss der Release-Kandidat sein.
nova_check_commit=$(git rev-parse HEAD)
nova_check_dir=$(mktemp -d)

python3 components/online/connector/tools/package.py --output "$nova_check_dir/source.tar.gz"
python3 -m venv "$nova_check_dir/venv"
"$nova_check_dir/venv/bin/python" -m pip install 'semgrep==1.188.0' 'ruamel.yaml==0.19.1'
"$nova_check_dir/venv/bin/python" -m pip freeze > "$nova_check_dir/tool-environment.txt"
curl -fLsS 'https://codeload.github.com/semgrep/semgrep-rules/tar.gz/8eb1ac1eaf0926a8b0434a68552f74edcda40db4' \
  -o "$nova_check_dir/rules.tar.gz"

unshare --user --map-root-user --net \
  "$nova_check_dir/venv/bin/python" tools/scan-online-connector.py \
  --source-archive "$nova_check_dir/source.tar.gz" \
  --source-commit "$nova_check_commit" \
  --rules-archive "$nova_check_dir/rules.tar.gz" \
  --out "$nova_check_dir/results"
```

Der Namespace-Befehl ist das Linux-Beispiel für einen Lauf ohne Netzwerk.
Wo User-Namespaces nicht verfügbar sind, den letzten Befehl in einer
anderweitig netzlosen Umgebung ausführen. Unabhängig davon verwendet das
Skript lokale Regeln und deaktiviert Telemetrie, Versionsabfragen und
Geheimnisvalidierung. Es verwendet keinen Cloud-Scan.
[Semgrep CLI](https://semgrep.dev/docs/cli-reference)

## Regelmäßiger CI-Lauf

Der [GitHub-Workflow](../.github/workflows/novaspace-online-static.yml)
prüft relevante Änderungen auf `main` und Pull Requests aus demselben
Repository. Zusätzlich ist ein täglicher Lauf um 03:23 UTC auf dem
Standardbranch vorgesehen. Der Zeitplan wird erst dort wirksam.

Die CI bereitet Quellarchiv, Werkzeug und festgelegtes Regelarchiv vor.
Der eigentliche Scan läuft in einem getrennten Netzwerk-Namespace mit den
Rechten des normalen Runner-Benutzers. Fehlt diese Isolation, schlägt der
Job fehl. Im öffentlichen Laufprotokoll stehen nur Commit, Werkzeug- und
Regelstand sowie Summen für Umfang, Abdeckungslücken und Treffer. Rohbefunde
und Scan-Logs werden nicht hochgeladen und beim Jobende entfernt.

Ein erfolgreicher CI-Lauf belegt die regelmäßige Ausführung der statischen
Analyse. Der Ergebnisstatus bleibt `review_required`. Der CI-Lauf ersetzt
weder die Sichtung der Ergebnisse noch den gesonderten Nachweis für den
tatsächlichen Release-Kandidaten.

## Ergebnis und Release-Entscheidung

`evidence.json` ordnet den Lauf dem angegebenen Commit, der Prüfsumme des
Quellarchivs und dem Regelstand zu. Die Datei enthält Umfang, Trefferzahl
und Lücken in der Abdeckung. `semgrep.json` und `semgrep.log` bleiben als
Arbeitsunterlagen lokal. Ein erfolgreicher Programmlauf ist keine
Release-Freigabe. Der Ergebnisstatus ist bewusst `review_required`.

1. Neue und unveränderte Hinweise getrennt sichten. Ein Treffer ist keine
   bestätigte Schwachstelle. Bestätigte relevante Befunde beheben oder die
   Veröffentlichung zurückstellen und den aktualisierten Kandidaten prüfen.
2. Parsergrenzen und ausgelassene Dateien ausdrücklich prüfen und angeben.
   Ein erfolgreicher Syntaxcheck ergänzt die Prüfung, ersetzt aber keine
   Semgrep-Abdeckung.
3. Für die Release-Dokumentation Commit, Prüfdatum, Werkzeug- und Regelstand,
   zusammengefasste Ergebnisse, offene Grenzen und Freigabeentscheidung
   festhalten. Öffentliche Notizen enthalten keine unbereinigten Rohbefunde.

**Referenzlauf vom 6. Dezember 2026.** Auf
[`9042aa3`](https://github.com/Windwanderer74/novaspace-connector/commit/9042aa38913ce92807118faff2074e45aeff4eb4)
wurden 194 Dateien vollständig und eine wegen einer Semgrep-Parsergrenze
teilweise geprüft. Die 65 Hinweise entsprachen dem vorherigen Lauf. Dieser
Referenzlauf belegt die erprobte Methode, nicht die Freigabe eines späteren Releases.
