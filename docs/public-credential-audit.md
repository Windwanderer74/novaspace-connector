# Prüfung des öffentlichen Git-Verlaufs auf Zugangsdaten

Der [Prüfworkflow](../.github/workflows/novaspace-public-credential-audit.yml)
untersucht die erreichbare Git-Historie des öffentlichen NovaSpace-Repositories.
Der Checkout lädt die Historie der sichtbaren Branches und Tags. Gitleaks
verwendet seine Standardregeln ohne repo-eigene Ausnahmen. Der Scan läuft
ohne Netzwerk im Standard-GitHub-Runner.

Das öffentliche Protokoll enthält Commit, Zahl der erreichbaren Commits,
Werkzeugversion und Zahl der Prüfkandidaten, zusätzlich gruppiert nach
Test/Beispiel, Dokumentation, übrigen Dateien und nicht zuordenbaren Angaben.
Diese Gruppierung ist keine Entscheidung über die Gültigkeit. Der Rohbericht und das
Scan-Protokoll werden nicht hochgeladen und am Jobende entfernt. Eine
Trefferzahl über null bedeutet zunächst Sichtungsbedarf, keinen Nachweis
eines gültigen Zugangsdatenlecks. Möglicherweise gültige Zugangsdaten werden
über den [vertraulichen Meldeweg](../SECURITY.md) behandelt, nicht in Issues
oder öffentlichen Laufprotokollen.

Die Prüfung untersucht keine privaten Systeme, keine separat veröffentlichten
Release-Anhänge und keine Gültigkeit von Zugangsdaten. Auch null Kandidaten
sind kein Beweis, dass eine Veröffentlichung keine Geheimnisse enthält.
