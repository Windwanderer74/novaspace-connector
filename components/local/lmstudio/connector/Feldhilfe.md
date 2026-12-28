# NovaSpace in LM Studio · Deutsch und Englisch

NovaSpace Connector 0.3.0 · Windows · `novaspace/connector`

**Sprache / Language** bestimmt die Meldungen und neuen Rückfragen ab dem nächsten Aufruf durch LM Studio. Deutsch ist voreingestellt. Unter jedem deutschen Feldnamen stehen der englische Name und beide Hilfen. Ohne gewählte Themen und ohne zusätzliche Werkzeuge öffnet das Plugin keine Sitzung. Eine Lesefreigabe bleibt beim Ausschalten eines Themas gespeichert. Bei „Nein“ kommen keine neuen Rechte hinzu. Prüfe die angebotenen Werkzeuge, da der Schalter in LM Studio noch aktiv aussehen kann. Die Schalter erteilen keine Schreibrechte.

**Sprache / Language** sets the language of messages and new prompts the next time LM Studio calls the plugin. German is the default. Each German field name has an English title and bilingual help below it. With all topics off and no additional tools, the plugin opens no session. Turning off a topic keeps its saved read permission. Choosing No adds no permissions. Check the available tools as the switch may still look active. Switches do not grant write access.

## So liest du den Werkzeugstatus · Reading the tool status

**NovaSpace-Konto · Connector 0.3.0 · Kern 1.37.3-local.2 · Steuer-App-Version unbekannt**

Die Spracheinstellung zeigt den benötigten Kern. Beim Werkzeugaufruf nennt der Status den geprüften lokalen Kern und das Werkzeugangebot deiner Sitzung. „Kalender 1, Basis 1“ bedeutet ein Kalenderwerkzeug und ein Basiswerkzeug. Eine bestehende Auswahl kann nach dem Rechteentzug noch sichtbar sein. Wenn der Kern die ausgeschaltete Verbindung meldet, erscheint „Zugriff verweigert“. Lade danach die Werkzeugliste erneut.

**NovaSpace account · Connector 0.3.0 · Core 1.37.3-local.2 · Control app version unknown**

The language setting shows the required core. During a tool call, the status shows the verified local core and the tools offered in your session. “Calendar 1, Basic 1” means one calendar tool and one basic tool. An earlier selection may still be visible after access is revoked. When the core reports a disabled connection, you see “Access denied”. Refresh the tool list afterwards.

| Einstellung und Schlüssel | Deutsch | English |
|---|---|---|
| Arbeit · Dateien · `files` | Dateien suchen und lesen. Änderungen benötigen eigene Rechte. | **Files** · Find and read files. Changes require separate permissions. |
| Arbeit · Deck · `deck` | Boards, Listen und Karten lesen. Änderungen erfordern zusätzliche Rechte. | **Deck** · Read boards, lists and cards. Changes require extra permissions. |
| Arbeit · Mindmap · `mindmap` | Umfasst Dateizugriff. Für verknüpfte Karten auch Deck wählen. | **Mind maps** · Includes file access. Also select Deck for linked cards. |
| Arbeit · Notizen · `notes` | Notizen lesen. Ändern und Löschen sind durch die Lesefreigabe nicht erlaubt. | **Notes** · Read notes. Read access does not allow editing or deletion. |
| Arbeit · Tabellen · `tables` | Tabellen und Zeilen lesen und durchsuchen. Keine Änderungen. | **Tables** · Read and search tables and rows. Read only. |
| Arbeit · Aufgaben · `tasks` | Aufgabenlisten und Aufgaben lesen. Änderungen benötigen eigene Rechte. | **Tasks** · Read task lists and tasks. Changes require separate permissions. |
| Arbeit · Kalender · `calendar` | Termine und Serien lesen und freie Zeiten suchen. Änderungen benötigen eigene Rechte. | **Calendar** · View events and series and find free time. Changes require separate permissions. |
| Arbeit · Kontakte · `contacts` | Adressbücher und Kontakte lesen. Änderungen benötigen eigene Rechte. | **Contacts** · Read address books and contacts. Changes require separate permissions. |
| Arbeit · Einladungen · `calendarInvitations` | Versand erfordert calendar:organize und kann E-Mails auslösen. Leserechte genügen nicht. | **Organize invitations** · Sending requires calendar:organize and may send email. Read access alone is insufficient. |
| Arbeit · Teilnahmeantworten · `invitationReplies` | Antworten erfordern calendar:schedule und können E-Mails auslösen. | **Reply to invitations** · Replies require calendar:schedule and may send email. |
| Arbeit · Formulare · `forms` | Formulare und Antworten mit den vorhandenen Rechten lesen. | **Forms** · Read forms and responses you have permission to view. |
| Arbeit · Lesezeichen · `bookmarks` | Zugängliche Lesezeichen suchen. Die Zielseiten bleiben geschlossen. | **Bookmarks** · Search accessible bookmarks without opening the linked pages. |
| Kommunikation · E-Mails · `mail` | Konten, Ordner und Nachrichten lesen. Kein Versand. | **Email** · Read accounts, folders and messages. Cannot send email. |
| Kommunikation · Mail-Entwürfe · `mailDrafts` | E-Mails lesen. Speichern erfordert zusätzlich mail:draft. Kein Versand. | **Email drafts** · Read email. Saving drafts also requires mail:draft. Cannot send email. |
| Kommunikation · Talk · `talk` | Gespräche lesen. Kein Versand. | **Talk** · Read conversations. Cannot send messages. |
| Kommunikation · Mitteilungen · `announcements` | Mitteilungen lesen. | **Announcements** · Read announcements. |
| Verwaltung · Dateifreigaben verwalten · `sharing` | Freigaben lesen. Änderungen erfordern files:share. | **Manage file shares** · View shares. Changes require files:share. |
| Verwaltung · Kalender verwalten · `calendarManagement` | Löschen und Wiederherstellen erfordern calendar:manage. Teilen erfordert calendar:share. | **Manage calendars** · Deletion and recovery require calendar:manage. Sharing requires calendar:share. |
| Verwaltung · Boardfreigaben verwalten · `boardShares` | Änderungen erfordern deck:share. Entzug einer direkten Nutzerfreigabe entfernt auch Kartenzuständigkeiten. | **Manage board shares** · Changes require deck:share. Revoking a direct user share also removes that user’s card assignments. |
| Verwaltung · Adressbücher verwalten · `contactBooks` | Teilen erfordert contacts:share. Löschen mit contacts:manage betrifft alle Kontakte und Freigaben. Rückweg ungewiss. | **Manage address books** · Sharing requires contacts:share. Deletion with contacts:manage affects all contacts and shares. Recovery is not guaranteed. |
| Verwaltung · Deck-Papierkorb verwalten · `deckTrash` | Löschen und Wiederherstellen von Karten oder Listen erfordert deck:trash. Mindmaps behalten den alten Stand. | **Manage Deck trash** · Deleting or restoring cards and lists requires deck:trash. Mind maps keep their earlier state. |
| Verwaltung · Datei-Papierkorb verwalten · `trash` | Löschen und Wiederherstellen eigener Dateien und Ordner erfordert files:trash. | **Manage file trash** · Deleting or restoring your files and folders requires files:trash. |
| Tools hinzufügen · `extraTools` | Ein genauer Name pro Eintrag, auch für abgewählte Themen. Lesefreigaben gelten weiter. Mail-Entwürfe brauchen ihren Schalter. | **Add individual tools** · One exact name per entry, even for topics that are off. Permissions still apply. Email drafts require their own switch. |
| Tools ausschließen · `excludedTools` | Ein genauer Name pro Eintrag. Ausschlüsse haben Vorrang. Die interne Kontoprüfung bleibt aktiv. | **Exclude individual tools** · One exact name per entry. Exclusions take priority. Sessions still verify the account. |

## Windows und NovaSpace · Windows and NovaSpace

**Deutsch** · Der persönliche Einstieg führt über die Anmeldung am eigenen NovaSpace-Konto, „KI einrichten“ und „In LM Studio installieren“. Prüfe vor der Kopplung, welches Konto im Browser angemeldet ist. Bestätige nur die gewünschten Lesebereiche. Die Windows-Dialoge folgen der Anzeigesprache des PCs. Der Sprachschalter im Plugin wirkt erst in LM Studio.

**English** · Sign in to your own NovaSpace account. Open “KI einrichten” (Set up AI) and choose “In LM Studio installieren” (Install in LM Studio). Before linking, check which account is signed in to your browser. Approve only the topics you want the connector to read. Setup dialogs follow your Windows display language. The plugin language setting applies in LM Studio.

[Anleitung · Windows guide](https://novaspace.info/index.php/apps/novaspace_site/anleitungen?kapitel=lm-studio-installieren)
