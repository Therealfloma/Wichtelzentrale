# Die geheime Wichtelagentur – Wichteljahr 2027

Statische, eigenständige Familien-Webseite für GitHub Pages. Keine externen Skripte oder Dienste; Besucher benötigen kein Konto.

## Veröffentlichung

- Den Inhalt dieses Webseitenordners in ein öffentliches GitHub-Repository laden.
- In Settings → Pages den Branch main und / (root) auswählen.
- Die angezeigte HTTPS-Adresse öffnen. Persönliche QR-Codes erst auf dieser endgültigen Adresse erzeugen.
- Der Wichtelmeister verwaltet Teilnehmer und Entwürfe in einem lokalen verschlüsselten Tresor.
- Zum Freischalten neuer Inhalte die in der Zentrale erzeugte **akten.js** im Repository ersetzen. Die bereitgestellte leere akten.js ist nur die Startdatei.
- Den privaten Tresor, die unverschlüsselten Vorlagen und alle persönlichen Links niemals im Repository ablegen.

## Datenschutz und Grenzen

Der Tresor verwendet AES-256-GCM mit einem aus dem Passwort per PBKDF2-SHA-256 (600000 Iterationen, zufälliges Salt) abgeleiteten Schlüssel. Familienakten werden vor dem Export unabhängig mit zufälligen 256-Bit-Schlüsseln verschlüsselt. Familienlinks enthalten den Schlüssel im URL-Fragment (#); es wird nicht in HTTP-Anfragen übertragen. Wer den Link besitzt, kann die Akte entschlüsseln. Persönliche Einladungs- und Geschenkauftragslinks sind ebenfalls Inhaberschlüssel. Sie dienen nicht als serverseitige Benutzerkonten.

Einmal erhaltene Inhalte oder alte Links lassen sich in einem statischen System nicht nachträglich widerrufen. Änderungen am lokalen Tresor und GitHub-Dateien löschen keine bereits gespeicherten Kopien oder Repository-Historie. Die Website ist öffentlich abrufbar, öffentliche Mitteilungen sind für alle sichtbar. Nur fällige, ausdrücklich freigegebene Kapitel werden in den Export aufgenommen; spätere Inhalte müssen vom Wichtelmeister zum Termin exportiert und hochgeladen werden. Die Uhr des Organisatorgeräts ist relevant. Es gibt keine automatische Zustellung, kein Live-Chat und keine zentrale Datenbank.

Das lokale Passwort kann nicht zurückgesetzt werden. Bewahre verschlüsselte Sicherungen privat auf. Ein geöffnetes Browserprofil, Schadsoftware oder manipulierte Website-Dateien könnten Zugriff auf entschlüsselte Daten erhalten. Die Software ist nicht unabhängig sicherheitsauditiert. GitHub kann übliche Verbindungsdaten wie IP-Adressen protokollieren.

## QR-Encoder

Lokaler QRCode-Encoder aus qrcode-terminal, Vendor QRCode von Kazuhiko Arase. Lizenzhinweise unter assets/. Keine externen QR-Dienste.

## Erste Einrichtung und regelmäßige Veröffentlichungen

1. Seite nach dem Hochladen über ihre GitHub-Pages-Adresse öffnen.
2. Wichtelmeister wählen, Passwort festlegen (früherer Tresor wird auf derselben Adresse erkannt).
3. Familien und Wichtel flexibel anlegen. Die Geschichte ist nicht festgelegt. Eine bereits vorhandene private Vorlagendatei kann optional importiert werden, gehört aber **nicht** auf GitHub.
   Im Wichtelmeisterbereich unter Startseite lassen sich Überschrift, Begrüßung und öffentliche Mitteilung frei bearbeiten.
4. Eine erste verschlüsselte akten.js erzeugen und im Repository ersetzen. Erst dann können Familien ihre Fallakte über ihre persönlich übermittelten QR-Ausweise öffnen.
5. Brief im Geschichtenbereich schreiben oder bearbeiten, den Empfängern zuweisen und auf „Zur Veröffentlichung freigegeben“ setzen. Kapitel werden nur am oder nach dem geplanten Datum exportiert. Private Druck-Briefe und Entwürfe werden nie veröffentlicht.
6. Bei jeder gewünschten Veröffentlichung eine neue akten.js exportieren und im Repository ersetzen. Familien müssen danach ihre Fallakte neu laden. QR-Code und Schlüssel bleiben unverändert.
7. Verschlüsselte Sicherungen herunterladen und privat aufbewahren. Alte Sicherungen aus der vorherigen Wichtelagentur-Version können wiederhergestellt werden.

Das Budget ist 20 € je Wichtel; die Auslosung sollte im November erfolgen. Der Wichteltermin ist der 26. Dezember 2027. Änderungen der Teilnehmerliste nach der Auslosung setzen die Zuordnung zurück und erfordern neue persönliche Aufträge. Bereits verteilte Links bleiben lesbar.
