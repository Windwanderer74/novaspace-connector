// SPDX-License-Identifier: AGPL-3.0-or-later
import {createConfigSchematics} from '@lmstudio/sdk';
import {homedir} from 'node:os';
import type {Topic} from './selection';

// LM Studio registers field metadata before the first host configuration read.
// Preserve the installation-specific prefix, types, order and defaults. Keep the two list titles short.
export const nsRead = require('./leserechte.cjs');
export const nsInstance:string = nsRead.profileKey(homedir());
type Field = Topic | 'extraTools' | 'excludedTools';
export const nsKey = <K extends Field>(key:K) => `ns${nsInstance}_${key}` as const;

export const globalFields=createConfigSchematics()
  .field('language','select',{
    displayName:'Sprache / Language',
    options:[{value:'de',displayName:'Deutsch'},{value:'en',displayName:'English'}],
    subtitle:'Meldungen und neue Rückfragen ab dem nächsten Aufruf. Feldhilfen bleiben zweisprachig. / Messages and new prompts from the next call. Field hints stay bilingual.',
  },'de')
  .build();

function hint(displayName:string, title:string, de:string, en:string) {
  return {displayName,subtitle:title+' · '+en+' / '+de};
}

export const configSchematics = createConfigSchematics()
  .field(nsKey('files'),'boolean',
    hint("Arbeit · Dateien", "Files", "Dateien suchen und lesen. Änderungen benötigen eigene Rechte.", "Find and read files. Changes require separate permissions."),false)
  .field(nsKey('deck'),'boolean',
    hint("Arbeit · Deck", "Deck", "Boards, Listen und Karten lesen. Änderungen erfordern zusätzliche Rechte.", "Read boards, lists and cards. Changes require extra permissions."),false)
  .field(nsKey('mindmap'),'boolean',
    hint("Arbeit · Mindmap", "Mind maps", "Umfasst Dateizugriff. Für verknüpfte Karten auch Deck wählen.", "Includes file access. Also select Deck for linked cards."),false)
  .field(nsKey('notes'),'boolean',
    hint("Arbeit · Notizen", "Notes", "Notizen lesen. Ändern und Löschen sind durch die Lesefreigabe nicht erlaubt.", "Read notes. Read access does not allow editing or deletion."),false)
  .field(nsKey('tables'),'boolean',
    hint("Arbeit · Tabellen", "Tables", "Tabellen und Zeilen lesen und durchsuchen. Keine Änderungen.", "Read and search tables and rows. Read only."),false)
  .field(nsKey('tasks'),'boolean',
    hint("Arbeit · Aufgaben", "Tasks", "Aufgabenlisten und Aufgaben lesen. Änderungen benötigen eigene Rechte.", "Read task lists and tasks. Changes require separate permissions."),false)
  .field(nsKey('calendar'),'boolean',
    hint("Arbeit · Kalender", "Calendar", "Termine und Serien lesen und freie Zeiten suchen. Änderungen benötigen eigene Rechte.", "View events and series and find free time. Changes require separate permissions."),false)
  .field(nsKey('contacts'),'boolean',
    hint("Arbeit · Kontakte", "Contacts", "Adressbücher und Kontakte lesen. Änderungen benötigen eigene Rechte.", "Read address books and contacts. Changes require separate permissions."),false)
  .field(nsKey('calendarInvitations'),'boolean',
    hint("Arbeit · Einladungen", "Organize invitations", "Versand erfordert calendar:organize und kann E-Mails auslösen. Leserechte genügen nicht.", "Sending requires calendar:organize and may send email. Read access alone is insufficient."),false)
  .field(nsKey('invitationReplies'),'boolean',
    hint("Arbeit · Teilnahmeantworten", "Reply to invitations", "Antworten erfordern calendar:schedule und können E-Mails auslösen.", "Replies require calendar:schedule and may send email."),false)
  .field(nsKey('forms'),'boolean',
    hint("Arbeit · Formulare", "Forms", "Formulare und Antworten mit den vorhandenen Rechten lesen.", "Read forms and responses you have permission to view."),false)
  .field(nsKey('bookmarks'),'boolean',
    hint("Arbeit · Lesezeichen", "Bookmarks", "Zugängliche Lesezeichen suchen. Die Zielseiten bleiben geschlossen.", "Search accessible bookmarks without opening the linked pages."),false)
  .field(nsKey('mail'),'boolean',
    hint("Kommunikation · E-Mails", "Email", "Konten, Ordner und Nachrichten lesen. Kein Versand.", "Read accounts, folders and messages. Cannot send email."),false)
  .field(nsKey('mailDrafts'),'boolean',
    hint("Kommunikation · Mail-Entwürfe", "Email drafts", "E-Mails lesen. Speichern erfordert zusätzlich mail:draft. Kein Versand.", "Read email. Saving drafts also requires mail:draft. Cannot send email."),false)
  .field(nsKey('talk'),'boolean',
    hint("Kommunikation · Talk", "Talk", "Gespräche lesen. Kein Versand.", "Read conversations. Cannot send messages."),false)
  .field(nsKey('announcements'),'boolean',
    hint("Kommunikation · Mitteilungen", "Announcements", "Mitteilungen lesen.", "Read announcements."),false)
  .field(nsKey('sharing'),'boolean',
    hint("Verwaltung · Dateifreigaben verwalten", "Manage file shares", "Freigaben lesen. Änderungen erfordern files:share.", "View shares. Changes require files:share."),false)
  .field(nsKey('calendarManagement'),'boolean',
    hint("Verwaltung · Kalender verwalten", "Manage calendars", "Löschen und Wiederherstellen erfordern calendar:manage. Teilen erfordert calendar:share.", "Deletion and recovery require calendar:manage. Sharing requires calendar:share."),false)
  .field(nsKey('boardShares'),'boolean',
    hint("Verwaltung · Boardfreigaben verwalten", "Manage board shares", "Änderungen erfordern deck:share. Entzug einer direkten Nutzerfreigabe entfernt auch Kartenzuständigkeiten.", "Changes require deck:share. Revoking a direct user share also removes that user’s card assignments."),false)
  .field(nsKey('contactBooks'),'boolean',
    hint("Verwaltung · Adressbücher verwalten", "Manage address books", "Teilen erfordert contacts:share. Löschen mit contacts:manage betrifft alle Kontakte und Freigaben. Rückweg ungewiss.", "Sharing requires contacts:share. Deletion with contacts:manage affects all contacts and shares. Recovery is not guaranteed."),false)
  .field(nsKey('deckTrash'),'boolean',
    hint("Verwaltung · Deck-Papierkorb verwalten", "Manage Deck trash", "Löschen und Wiederherstellen von Karten oder Listen erfordert deck:trash. Mindmaps behalten den alten Stand.", "Deleting or restoring cards and lists requires deck:trash. Mind maps keep their earlier state."),false)
  .field(nsKey('trash'),'boolean',
    hint("Verwaltung · Datei-Papierkorb verwalten", "Manage file trash", "Löschen und Wiederherstellen eigener Dateien und Ordner erfordert files:trash.", "Deleting or restoring your files and folders requires files:trash."),false)
  .field(nsKey('extraTools'),'stringArray',
    {...hint("Tools hinzufügen", "Add individual tools", "Ein genauer Name pro Eintrag, auch für abgewählte Themen. Lesefreigaben gelten weiter. Mail-Entwürfe brauchen ihren Schalter.", "One exact name per entry, even for topics that are off. Permissions still apply. Email drafts require their own switch."),allowEmptyStrings:false},[])
  .field(nsKey('excludedTools'),'stringArray',
    {...hint("Tools ausschließen", "Exclude individual tools", "Ein genauer Name pro Eintrag. Ausschlüsse haben Vorrang. Die interne Kontoprüfung bleibt aktiv.", "One exact name per entry. Exclusions take priority. Sessions still verify the account."),allowEmptyStrings:false},[])
  .build();
