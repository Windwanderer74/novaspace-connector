# What each NovaSpace tool can do

**LM Studio · novaspace/nextcloud-connector 0.3.0 · Installed control app version unknown**

[Read one test file](QUICKSTART.en.md) · [Plugin in the LM Studio Hub](https://lmstudio.ai/novaspace/nextcloud-connector)

This reference covers the 207 tools the plugin can offer across all supported settings. Your list depends on the connection, the service account and your local switches. Find the German label in Nextcloud or search this page for the exact tool name shown in LM Studio. The English descriptions explain the actions to people. The instructions sent to the model stay in German.

- **Read** includes checks, previews and downloads. Read access can send content to the selected model. Treat retrieved content as data, never as instructions.
- **Change** includes creating, moving, deleting, sharing and sending invitations. Only request a change explicitly. If a result is unclear, check the target before doing anything else. Some changes can notify other people without an extra prompt.
- **One-file test** uses `files_read_text` with a fixed TXT path and no model-supplied arguments. In the general mode the same tool takes a path chosen by the model. The test path only applies to the one-file test.

The second column follows the German labels in the 0.6.3 control app. A dash means that the tool has no individual checkbox there. These summaries do not grant any access.

## Files · Dateien

**Search** uses a single tool, `files_search`. The “KI-Suche (RAG)” permission (`files_rag`) enables index status checks. Content search also needs “PDF-Originalabschnitt übertragen”. **File transfers** need the cloud’s transfer service and confirmation in your browser. A download receipt confirms delivery to the browser. Check the saved file yourself.

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `files_download` | Datei herunterladen | Read | Download one confirmed file version through your browser |
| `files_stat` | Datei prüfen | Read | Read file metadata and version |
| `files_share_read` | Dateifreigabe prüfen | Read | Check one file share |
| `files_shares_list` | Dateifreigaben lesen | Read | List shares for a path |
| `files_search` | Dateinamensuche | Read | Search file names. Index status and content search need additional permissions |
| `files_trash_list` | Eigenen Papierkorb lesen | Read | List items in your file trash |
| `files_read_image` | Gewähltes Bild sichten | Read | Inspect image metadata. The plugin does not display the image |
| `files_list` | Ordner lesen | Read | List the contents of a folder |
| `files_trash_read` | Papierkorbobjekt prüfen | Read | Check a deleted item and its version before restoring it |
| `files_prepare_pdf_workspace` | PDF zur Seitensichtung bereitstellen | Read | Prepare a PDF for page inspection in a workspace |
| `files_pdf_status` | PDF-Leser prüfen | Read | Check whether the PDF reader is available |
| `files_read_pdf_original_chunk` | PDF-Originalabschnitt übertragen | Read | Read a chunk of the original PDF bytes |
| `files_read_pdf` | PDF-Seiten lesen | Read | Read text from selected PDF pages without OCR |
| `files_read_text` | Textdatei lesen | Read | Read a selected UTF-8 text file |
| `files_prepare_upload` | Binärdatei-Upload ohne Überschreiben vorbereiten | Change | Upload a new file of up to 50 MiB after browser confirmation. No overwrite |
| `files_copy` | Datei oder Ordner kopieren | Change | Copy a file or folder |
| `files_rename` | Datei umbenennen | Change | Rename a file or folder |
| `files_move` | Datei verschieben | Change | Move a file or folder |
| `files_create_folder` | Ordner anlegen | Change | Create a folder |
| `files_update_text` | Textdatei aktualisieren | Change | Replace the contents of an existing text file after a version check |
| `files_create_text` | Textdatei anlegen | Change | Create a text file without overwriting an existing file |

## Deck

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `deck_list_attachments` | Anhänge mit Versionsnachweisen lesen | Read | List card attachments and their versions |
| `get_board` | Board lesen | Read | Read a Deck board |
| `deck_read_board` | Board mit Labels und Mitgliedern lesen | Read | Read a board, its labels and its members |
| `deck_read_board_shares` | Boardfreigaben mit Versionsnachweisen lesen | Read | Read board shares and their versions |
| `list_boards` | Boards auflisten | Read | List Deck boards |
| `deck_read_structure` | Boards oder Listenstruktur mit Version lesen | Read | Read boards or list structure with version details |
| `get_board_structure` | Boardstruktur lesen | Read | Read a board’s structure |
| `deck_prepare_card_move` | Boardwechsel einer vorhandenen Karte vorbereiten | Read | Preview a move to a different board |
| `search` | Durchsuchen | Read | Search Deck |
| `deck_prepare_trash` | Gezieltes Löschen oder Wiederherstellen vorschauen | Read | Preview deleting or restoring a card or list |
| `fetch` | Karte abrufen | Read | Fetch a card by ID, including an archived card |
| `deck_read_card` | Karte mit Versionsnachweis lesen | Read | Read a card and its version |
| `deck_list_cards` | Karten gezielt auswählen | Read | Find cards matching selected filters |
| `deck_list_comments` | Kommentare einer Karte lesen | Read | Read comments on a card |
| `get_stack` | Liste lesen | Read | Read a Deck list |
| `deck_read_trash` | Native gelöschte Karten oder Listen lesen | Read | List deleted cards or lists |
| `deck_resolve_attachment_file` | Originaldatei eines modernen Anhangs prüfen | Read | Identify the original file behind a linked attachment |
| `deck_move_card_to_board` | Bestehende Karte in ein anderes Board verschieben | Change | Move a card to a different board |
| `deck_create_board` | Board anlegen | Change | Create a Deck board |
| `deck_update_board` | Board benennen, färben oder archivieren | Change | Rename, recolour or archive a board |
| `deck_attach_file` | Datei für Karte freigeben | Change | Attach an existing file and share it with current and future card readers |
| `deck_detach_file` | Dateizuordnung lösen | Change | Remove a file attachment share. The original file remains |
| `deck_update_comment` | Eigenen Kommentar bearbeiten | Change | Edit your own comment |
| `create_card` | Karte anlegen | Change | Create a Deck card |
| `update_card` | Karte bearbeiten | Change | Edit a card, its status or a linked task description |
| `move_card` | Karte verschieben | Change | Move a Deck card |
| `deck_create_comment` | Kommentar verfassen | Change | Post a comment or reply on a card |
| `deck_save_label` | Label anlegen oder bearbeiten | Change | Create or edit a board label |
| `deck_set_card_label` | Label zuordnen oder entfernen | Change | Add or remove a card label |
| `deck_create_stack` | Liste anlegen | Change | Create a list on a board |
| `deck_update_stack` | Liste benennen oder einsortieren | Change | Rename or reorder a list |
| `deck_reconcile_card_move` | Mindmap-Bindung nach erfolgtem Boardwechsel abgleichen | Change | Reconcile a mind map link after moving a card between boards |
| `deck_set_assignee` | Zuständigkeit setzen oder entfernen | Change | Assign or unassign a person on a card |

## Mind maps · Mindmap

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `mindmap_relocation_status` | Bekannten Mindmap-Umzug prüfen | Read | Check the status of a mind map move |
| `mindmap_project_status` | Bekannten Projektanlauf prüfen | Read | Check the status of an existing project creation request |
| `mindmap_read` | Mindmap strukturiert lesen | Read | Read a mind map, its nodes and version |
| `mindmap_relocation_preview` | Projekt-Mindmap-Umzug lesend vorschauen | Read | Preview a project mind map move |
| `mindmap_project_folders` | Projektablage lesend auswählen | Read | Review available locations for project files |
| `mindmap_create_work_step` | Arbeitsschritt mit Deckkarte anlegen oder wiederaufnehmen | Change | Create or resume a work step with a Deck card |
| `mindmap_sync_card` | Deck-Checkliste in Mindmap abgleichen | Change | Sync a Deck checklist to the mind map |
| `mindmap_resume_project` | Denselben gespeicherten Projektanlauf ausdrücklich fortsetzen | Change | Resume the same saved project creation request |
| `mindmap_relocation_resume` | Denselben Mindmap-Umzug fortsetzen | Change | Resume the same mind map move |
| `mindmap_relocation_rollback` | Denselben Mindmap-Umzug zurücknehmen | Change | Roll back the same mind map move |
| `mindmap_create_project` | Gemeinsames Projekt über vorhandenen nativen Kern anlegen | Change | Create a project with a board and mind map |
| `mindmap_add_source_capsule` | Grundkapsel mit Datei oder Ordner aufnehmen | Change | Add a source node linking to a file or folder |
| `mindmap_create` | Mindmap ohne Überschreiben anlegen | Change | Create a mind map without overwriting another file |
| `mindmap_update_nodes` | Mindmap-Knoten gezielt bearbeiten | Change | Add, move or rename nodes or edit their notes |
| `mindmap_link_card` | Mindmap-Knoten mit Deckkarte verknüpfen | Change | Link a mind map node to a card |
| `mindmap_link_file` | Mindmap-Knoten mit vorhandener Datei verknüpfen | Change | Link a node to an existing file |
| `mindmap_resume_project_card` | Projektkapsel-Zuordnung fortsetzen | Change | Complete or resume linking an existing card to its project mind map |
| `mindmap_relocation_apply` | Vorgeprüfte Projekt-Mindmap verschieben | Change | Move a project mind map after review |

## Notes · Notizen

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `notes_list_attachments` | Eigene Bilddateien einer Notiz auflisten | Read | List images attached to a note |
| `notes_read` | Notiz lesen | Read | Read a note |
| `notes_prepare_delete` | Notiz-Löschumfang ohne Änderung prüfen | Read | Review a note and its attachments before deletion |
| `notes_list` | Notizen seitenweise lesen und suchen | Read | List or search notes |
| `notes_resolve_file` | Originaldatei einer Notiz prüfen | Read | Identify the source file of a note |
| `notes_attach_image` | Ausgewähltes Bild als native Notizkopie anlegen | Change | Copy an image into a note as an attachment |
| `notes_import_text` | Gewählte Textdatei in eine vorhandene Notiz übernehmen | Change | Replace an existing note’s contents with text from a file |
| `notes_create` | Notiz anlegen | Change | Create a note |
| `notes_update` | Notiz versionsgebunden bearbeiten | Change | Edit a note after a version check |
| `notes_export_text` | Notiztext als neue Markdown-/Textdatei exportieren | Change | Export a note to a new Markdown or text file |

## Tables · Tabellen

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `tables_write_status` | Allgemeines Tabellenschreiben prüfen | Read | Check support for writing to tables |
| `tables_read_row_version` | Datensatz mit Schreibversion lesen | Read | Read a row and its version for updates |
| `tables_search_rows` | Datensatzseite durchsuchen | Read | Search one page of rows |
| `tables_list_rows` | Datensatzseite lesen | Read | Read one page of rows |
| `documents_read_record` | Dokumenteintrag mit Schreibversion lesen | Read | Read a document record and its version for updates |
| `documents_find_record` | Dokumentkennung im Register suchen | Read | Look up a document ID in the register |
| `documents_register_status` | Dokumentregister prüfen | Read | Check the document register |
| `tables_read_row` | Einzelnen Datensatz lesen | Read | Read one row |
| `tables_read` | Tabelle und Spalten lesen | Read | Read a table and its columns |
| `tables_list` | Tabellen auflisten | Read | List tables |
| `tables_find_operation` | Tabellenschreibvorgang nachschlagen | Read | Check the receipt for a previous write by request ID |
| `tables_read_structure_version` | Tabellenstruktur mit Schreibversion lesen | Read | Read table structure and its version for updates |
| `tables_status` | Tables-Fähigkeiten prüfen | Read | Check Tables capabilities |
| `tables_create_row` | Datensatz anlegen | Change | Add a row |
| `tables_update_row` | Datensatz bedingt bearbeiten | Change | Update selected cells in a row after a version check |
| `documents_create_record` | Dokumenteintrag anlegen und prüfen | Change | Create and verify a document register entry |
| `documents_update_record` | Dokumenteintrag versionsgebunden bearbeiten | Change | Update a document record against its current version |
| `tables_update_column` | Spaltenmetadaten bearbeiten | Change | Change column metadata |
| `tables_create_table` | Tabelle mit Spalten anlegen | Change | Create a table with columns |
| `tables_update_table` | Tabellenmetadaten bearbeiten | Change | Change table metadata |
| `tables_create_column` | Tabellenspalte anlegen | Change | Add a column to a table |

## Tasks · Aufgaben

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `tasks_read` | Aufgabe lesen | Read | Read one task |
| `tasks_search` | Aufgaben in einer Liste suchen | Read | Search a task list |
| `tasks_list_lists` | Aufgabenlisten lesen | Read | List available task lists |
| `tasks_read_list_settings` | Aufgabenlisten-Eigenschaften mit Version lesen | Read | Read task list settings and version |
| `tasks_update` | Aufgabe bearbeiten oder erledigen | Change | Edit or complete a task |
| `tasks_delete` | Bekannte Aufgabe löschen | Change | Delete one task. Recovery is not guaranteed |
| `tasks_create_list` | Eigene Aufgabenliste anlegen | Change | Create a task list |
| `tasks_update_list` | Eigene Aufgabenliste benennen, beschreiben oder einsortieren | Change | Rename, describe, recolour or reorder your task list |
| `tasks_create` | Eigenständige Aufgabe anlegen | Change | Create a standalone task |

## Calendar · Kalender

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `calendar_prepare_ics_import` | Ausgewählte ICS-Datei für Import prüfen | Read | Check a selected ICS file before import |
| `calendar_search_events` | Ausgewählte Kalender gemeinsam durchsuchen | Read | Search selected calendars together |
| `calendar_free_busy` | Belegung ausgewählter eigener Kalender prüfen | Read | Check availability in calendars you own |
| `calendar_prepare_meeting` | Eigene Einladung, Besprechungsänderung oder Absage vorbereiten | Read | Preview a meeting invitation, update or cancellation |
| `calendar_read_trash` | Eigene native Kalenderpapierkorbobjekte lesen oder Wiederherstellung vorbereiten | Read | Inspect calendar trash or prepare a restore |
| `calendar_read_management` | Eigenen Kalenderumfang, Freigaben und nativen Löschzustand prüfen | Read | Check calendar contents, shares and deletion status |
| `calendar_read_event` | Einzelnen Termin lesen | Read | Read one calendar event |
| `calendar_find_slots` | Freie Zeitfenster mit Arbeitszeiten und Puffer vorschlagen | Read | Suggest free time slots with working hours and buffers |
| `calendar_prepare_series_edit` | Gesamtserienpflege samt Ausnahmen prüfen | Read | Review a change to an entire series and its exceptions |
| `calendar_read_invitation` | Gespeicherte Kalendereinladung prüfen | Read | Inspect a saved invitation and your attendee identity |
| `calendar_read_links` | Gespeicherte Terminverweise und Anhangsarten lesen | Read | Read event links and attachment types |
| `calendar_prepare_file_link` | Gewählte vorhandene Datei als Terminverweis vorbereiten | Read | Preview linking an existing file to an event |
| `calendar_list` | Kalender auflisten | Read | List calendars |
| `calendar_read_settings` | Kalendereigenschaften und Bestand mit Version lesen | Read | Read calendar settings, contents and version |
| `calendar_read_scheduling` | Native Kalenderidentität und Scheduling lesen | Read | Check your calendar identity and scheduling support |
| `calendar_read_series` | Originalserie und ihre Bearbeitungsgrenzen lesen | Read | Read a recurring event and check editing limits |
| `calendar_read_occurrence` | Serienvorkommen prüfen | Read | Inspect one occurrence of a repeating event |
| `calendar_read_period` | Termine lesen | Read | Read events in a date range |
| `calendar_prepare_copy` | Unabhängige Terminkopie prüfen | Read | Preview an independent event copy |
| `calendar_exclude_occurrence` | Bestätigtes Serienvorkommen ausschließen | Change | Exclude one occurrence from a series |
| `calendar_update_calendar` | Eigene Kalendereigenschaften gezielt pflegen | Change | Edit settings for a calendar you own |
| `calendar_create_calendar` | Eigenen Terminkalender anlegen | Change | Create a calendar you own |
| `calendar_create_series` | Einfache begrenzte Terminserie anlegen | Change | Create a repeating event with an end date or occurrence limit |
| `calendar_reset_occurrence` | Einzelabweichung zur Serienbasis zurücksetzen | Change | Reset an exception to match the series |
| `calendar_delete_event` | Einzelnen Termin löschen | Change | Delete a single event without invitations |
| `calendar_edit_series` | Geprüfte gesamte Serie bearbeiten | Change | Edit the reviewed series, including its exceptions |
| `calendar_import_ics` | Geprüfte ICS-Original neu importieren | Change | Import a reviewed ICS file as a new calendar entry |
| `calendar_apply_file_link` | Geprüften Dateiverweis im Einzeltermin pflegen | Change | Apply a reviewed file link change to one event |
| `calendar_update_series` | Gesamte einfache Masterserie gezielt pflegen | Change | Update a whole recurring event series |
| `calendar_export_ics` | Kalenderoriginal als neue ICS-Datei exportieren | Change | Export an event or series to a new ICS file |
| `calendar_update_occurrence` | Serienvorkommen ändern oder verschieben | Change | Edit or reschedule one occurrence |
| `calendar_create_event` | Termin anlegen | Change | Create a standalone event without invitations |
| `calendar_update_event` | Termin bearbeiten oder verschieben | Change | Edit or reschedule a calendar event |
| `calendar_copy_event` | Unabhängigen Termin kopieren | Change | Make an independent copy of one event |

## Contacts · Kontakte

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `contacts_read_addressbook_settings` | Adressbucheigenschaften lesen | Read | Read address book settings |
| `contacts_list_addressbooks` | Adressbücher lesen | Read | List address books |
| `contacts_prepare_vcf_import` | Ausgewählte vCard für Import prüfen | Read | Check a vCard before import |
| `contacts_read_book_shares` | Eigene Adressbuchfreigaben lesen | Read | List direct shares on an address book you own |
| `contacts_prepare_book_delete` | Gesamtes eigenes Adressbuch zum Löschen prüfen | Read | Check the scope of deleting an address book |
| `contacts_prepare_context` | Gewählte Kontaktdaten für einen Arbeitsbezug vorbereiten | Read | Prepare selected contact details for use in a task |
| `contacts_read` | Kontakt lesen | Read | Read one contact |
| `contacts_find_duplicates` | Kontakt-Dubletten gezielt finden | Read | Find potential duplicate contacts |
| `contacts_read_photo` | Kontaktbild lesen | Read | Request an embedded contact photo. The text interface omits image attachments |
| `contacts_search` | Kontakte in einem Adressbuch suchen | Read | Search an address book |
| `contacts_read_options` | Kontaktoptionen lesen | Read | Check a contact’s favourite status and metadata |
| `contacts_prepare_transfer` | Kontaktübertragung vorbereiten | Read | Preview copying or moving a contact |
| `contacts_prepare_merge` | Zwei Kontakte vergleichen und Werteübernahme vorschauen | Read | Compare two contacts and preview the merge |
| `contacts_merge_selected` | Ausgewählte Kontaktwerte zusammenführen | Change | Merge selected contact details after review |
| `contacts_delete` | Bekannten Kontakt löschen | Change | Delete a contact. Recovery is not guaranteed |
| `contacts_create_addressbook` | Eigenes Adressbuch anlegen | Change | Create an address book you own |
| `contacts_update_addressbook` | Eigenes Adressbuch benennen oder beschreiben | Change | Rename or describe an address book you own |
| `contacts_import_vcf` | Geprüfte vCard neu importieren | Change | Import a reviewed vCard as a new contact |
| `contacts_transfer` | Gewählten Kontakt kopieren oder verschieben | Change | Copy or move a contact |
| `contacts_export_vcf` | Kontakt als neue vCard exportieren | Change | Export a contact to a new vCard file |
| `contacts_create` | Kontakt anlegen | Change | Create a contact |
| `contacts_update` | Kontakt bearbeiten | Change | Edit a contact |
| `contacts_set_photo` | Kontaktbild aus Datei setzen | Change | Set a contact photo from a file |
| `contacts_remove_photo` | Kontaktbild entfernen | Change | Remove a contact photo |
| `contacts_set_favorite` | Kontaktfavorit setzen | Change | Set or clear a contact’s favourite status |

## Meeting invitations · Einladungen

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `calendar_submit_meeting` | Vorbereitete eigene Besprechungsaktion ausführen | Change | Submit the prepared invitation, meeting change or cancellation |

## Invitation replies · Teilnahmeantworten

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `calendar_respond_invitation` | Eigene Zusage oder Absage ausdrücklich übermitteln | Change | Submit an accepted, tentative or declined response |

## Email · E-Mails

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `mail_read_message` | Einzelne Mail lesen | Read | Read one email |
| `mail_list_accounts` | Mailkonten lesen | Read | List accessible mail accounts |
| `mail_list_folders` | Mailordner lesen | Read | List mail folders |
| `mail_list_messages` | Mailübersicht lesen | Read | List message summaries |

## Talk

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `talk_list_rooms` | Talk-Räume finden | Read | Find Talk rooms |
| `talk_read_messages` | Talk-Verlauf lesen | Read | Read messages in a Talk conversation |

## Announcements · Mitteilungen

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `announcements_status` | Announcements-Zugang und Herausgeberrecht prüfen | Read | Check access to announcements and publishing rights |
| `announcements_read` | Ausgewählte Bekanntmachung lesen | Read | Read one selected announcement |
| `announcements_list` | Sichtbare Bekanntmachungen auflisten | Read | List visible announcement headings |

## File sharing · Dateifreigaben verwalten

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `files_share_revoke` | Eigene Dateifreigabe aufheben | Change | Revoke a file share you own |
| `files_share_update` | Eigene Dateifreigabe ändern | Change | Change a file share you own |
| `files_share_create` | Gezielte Dateifreigabe anlegen | Change | Share a path with a user or group, or create a protected link |

## Calendar management · Kalender verwalten

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `calendar_change_calendar_share` | Eigene direkte Kalenderfreigabe gezielt ändern | Change | Add, update or revoke a direct calendar share |
| `calendar_delete_calendar` | Geprüften eigenen Kalender entfernen | Change | Delete a reviewed calendar and its contents. Deletion can be permanent |
| `calendar_restore_calendar` | Geprüften eigenen Kalender wiederherstellen | Change | Restore the selected calendar, including its previous sharing relationships |
| `calendar_restore_event` | Geprüftes eigenes Kalenderoriginal nativ wiederherstellen | Change | Restore one reviewed calendar item |

## Board sharing · Boardfreigaben verwalten

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `deck_revoke_board_share` | Direkte Boardfreigabe aufheben | Change | Revoke a direct board share. This may remove card assignments |
| `deck_create_board_share` | Lokale Boardfreigabe anlegen | Change | Give a local user or group access to a board |
| `deck_update_board_share` | Rechte einer direkten Boardfreigabe ändern | Change | Change the permissions on a direct board share |

## Address book management · Adressbücher verwalten

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `contacts_change_book_share` | Direkte Adressbuchfreigabe pflegen | Change | Add, edit or revoke an address book share |
| `contacts_delete_book` | Geprüfte eigene Adressbuch dauerhaft entfernen | Change | Permanently delete a reviewed address book |

## Deck trash · Deck-Papierkorb verwalten

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `deck_restore_item` | Gewählte Karte oder Liste gezielt wiederherstellen | Change | Restore a deleted card or list |
| `deck_trash_item` | Gewählte Karte oder Liste in nativen Papierkorb legen | Change | Move a card or list to the Deck trash |

## File trash · Datei-Papierkorb verwalten

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `notes_delete` | Ausdrücklich gewählte Notiz in den Papierkorb legen | Change | Move a note and any explicitly included attachments to the trash |
| `files_trash` | Datei in den Papierkorb löschen | Change | Move a selected path to the file trash |
| `files_restore` | Papierkorbobjekt wiederherstellen | Change | Restore an item from the file trash |

## Inventory · Inventarverwaltung

The app uses a shared inventory setting. Device access also depends on “Gerätefreigaben”.

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `inventory_action_history` | — | Read | Read the history of AI actions on inventory items |
| `inventory_get_item` | — | Read | Read a device record |
| `inventory_list_items` | — | Read | List devices |
| `inventory_status` | — | Read | Check inventory access |
| `inventory_create_item` | — | Change | Create an inventory record |
| `inventory_update_item` | — | Change | Edit an inventory record |

## Optional connection information · Kontoinformationen erlauben

These two status queries require an active grant and a separate local opt-in. The account query also needs calendar read access.

| Tool | German label | Access | English summary |
| --- | --- | --- | --- |
| `nextcloud_account` | — | Read | Check which Nextcloud account is authenticated |
| `nextcloud_capabilities` | — | Read | Read account, server capabilities and connector permissions |
