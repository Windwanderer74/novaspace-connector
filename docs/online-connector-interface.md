# NovaSpace Online Connector – Schnittstellenreferenz

Diese Referenz gilt für den **öffentlichen Online-Connector 1.37.0** unter
[`components/online/connector/`](../components/online/connector/). Nicht erfasst
sind der separate MCP-Pilotdownload, native Nextcloud-Apps und historische
Wartungspfade. Die Beispiele enthalten keine Zugangsdaten und wurden nicht
gegen eine Live-Installation ausgeführt.

## Weboberfläche und MCP

Alle relativen Pfade beziehen sich auf die HTTPS-Adresse der jeweiligen
Connector-Installation.

| Schnittstelle | Eingabe | Ausgabe |
| --- | --- | --- |
| `GET /` | Keine Anfragedaten erforderlich. | HTML-Startseite mit Link zur Anleitung. |
| `GET /anleitung` | Keine Anfragedaten erforderlich. | HTML-Anleitung mit Nutzerbeispielen. |
| `POST /deck-mcp` | MCP-Nachricht als JSON-RPC 2.0 mit einem für diese Verbindung ausgestellten Bearer-Token. Der MCP-Client verhandelt das Protokoll und setzt die Transport-Header. | MCP-Antwort gemäß Transport, zum Beispiel JSON beziehungsweise ein Ereignisstrom. |

Der Client beginnt mit `initialize`. Mit `tools/list` liest er die tatsächlich
angebotenen Werkzeugnamen, Beschreibungen und Eingabeschemata aus. Wenn der
Server `nextCursor` liefert, nutzt der Client ihn für die nächste Seite. Ein
Werkzeug wird mit `tools/call`, `params.name` und `params.arguments` aufgerufen.
Die tatsächliche Sichtbarkeit und Berechtigung hängen von der jeweiligen
Verbindung und den Freigaben ab. Der veröffentlichte Quellstand belegt keinen
bestimmten Werkzeugstand eines verbundenen Clients.

Zwei lesende Beispiele für die Argumente und die fachliche Ausgabe:

| Werkzeug | Argumente | Ausgabe |
| --- | --- | --- |
| `list_boards` | `{}`. Voraussetzung ist `deck:read`. | `boards`, ein Array mit `id`, `title`, `color` (gegebenenfalls `null`) und `url`. Keine Listen- oder Karteninhalte. |
| `deck_read_structure` | `{}` oder `{"boardId": 42}` mit einer positiven ganzzahligen ID. Voraussetzung ist `deck:read`. | Ohne ID `boards` und `version`. Mit ID `board`, `boardVersion`, `stacks` und `version`. Für eine Liste werden `id`, `boardId`, `title` und `order` geliefert. |

Beispiel für einen JSON-RPC-Aufruf über einen initialisierten Client. ID 42 ist
rein fiktiv:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": { "name": "deck_read_structure", "arguments": { "boardId": 42 } }
}
```

Die beiden Werkzeuge liefern ihre fachlichen Daten bei Erfolg in
`result.structuredContent` und zusätzlich als JSON-Text in `result.content`.
Eine nicht autorisierte HTTP-Anfrage kann mit `401` und einem
`WWW-Authenticate`-Hinweis beantwortet werden. Fehlende Werkzeugrechte können
auch als MCP-Werkzeugfehler mitgeteilt werden. Ein Lesezugriff verändert keine
Deck-Daten.

## Anmeldung und Verbindungsfreigabe

| Schnittstelle | Eingabe | Ausgabe |
| --- | --- | --- |
| `GET /.well-known/oauth-authorization-server` | Keine Anfragedaten erforderlich. | JSON mit Aussteller, Anmelde-, Token- und Registrierungsendpunkt, unterstützten Berechtigungen sowie Authorization Code mit PKCE `S256`. |
| `GET /.well-known/oauth-protected-resource/deck-mcp` | Keine Anfragedaten erforderlich. | JSON-Metadaten der geschützten Ressource mit Aussteller und unterstützten Berechtigungen. |
| `POST /oauth/register` | JSON mit `redirect_uris` für unterstützte öffentliche ChatGPT-Connector-Clients. | Bei Erfolg `201` mit `client_id`, den registrierten Umleitungsadressen und Metadaten zum OAuth-Client. |
| `/oauth/authorize` | Der Client übergibt die OAuth-Parameter des Authorization-Code-Flows mit PKCE. Die Nutzerin oder der Nutzer prüft die angeforderten Freigaben im Browser. | Bei erfolgreicher Freigabe Rückleitung mit Autorisierungscode an die registrierte Adresse. |
| `POST /oauth/token` | Formulardaten für `grant_type=authorization_code`, Code und zugehörige Client-/PKCE-Daten. | Bei Erfolg JSON mit `access_token`, `token_type`, `expires_in` und `scope`. Bei einem fehlgeschlagenen Austausch kommt eine OAuth-Fehlerantwort. |

Nur die für den Anwendungsfall benötigten Berechtigungen freigeben. Tokens und
Betreiber-Zugangsdaten gehören nicht in Beispiele, URLs oder öffentliche
Fehlerberichte. Hinweise zum eigenen Betrieb und zur Plattform-Anmeldung stehen
in der [Bauanleitung](../components/online/connector/BUILD.md).

Die Quellbelege sind die [MCP-Route](../components/online/connector/app/deck-mcp/route.ts),
[`list_boards`](../components/online/connector/lib/mcp.ts),
[`deck_read_structure`](../components/online/connector/lib/mcp-deck-work.ts) und die
[OAuth-Metadaten](../components/online/connector/app/.well-known/oauth-authorization-server/route.ts).
Die [Versionshinweise](../CHANGELOG.md) dokumentieren die Quellstände.

### Signierschlüssel für den Betrieb

Der Online-Connector erzeugt seine Signierschlüssel nicht selbst. Sie werden
bei der Bereitstellung getrennt eingerichtet.

- Für `OAUTH_SIGNING_SECRET` ein eigenes, kryptografisch zufällig erzeugtes
  Geheimnis mit mindestens 32 Zufallsbytes verwenden. Eine daraus erzeugte
  Textdarstellung kann im Secret-Speicher hinterlegt werden. Die Prüfung
  auf mindestens 32 Zeichen im Connector misst nicht die Zufälligkeit.
- Für `NOVASPACE_ASSERTION_JWK` einen privaten RSA-Schlüssel mit mindestens
  2048 Bit für [RS256](https://datatracker.ietf.org/doc/html/rfc7518#section-3.3)
  verwenden. Entscheidend ist die Bitlänge des RSA-Modulus, nicht die
  Zeichenanzahl des JWK-Texts. Die Länge vor der Bereitstellung anhand des
  öffentlichen Schlüsselteils prüfen. Nur der passende öffentliche Teil wird
  in der nativen Vertrauenskonfiguration hinterlegt.

Diese Angaben sind Vorgaben für die Bereitstellung. Sie belegen weder eine
automatische Prüfung der RSA-Mindestlänge in dieser Connector-Fassung noch
die Schlüssellänge einer laufenden Installation.
