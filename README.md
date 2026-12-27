# Die geheime Wichtelagentur 2027
Eigenständige statische Familien-Webseite für GitHub Pages. Keine ChatGPT-Verbindung, keine Serverdatenbank, keine externen Skripte oder Konten für Besucher.

## Kostenlos veröffentlichen
1. Auf GitHub anmelden und ein neues **öffentliches Repository** namens `wichtelagentur-2027` anlegen (z. B. über https://github.com/new).
2. ZIP entpacken. Den INHALT des Ordners hochladen (index.html muss auf oberster Ebene liegen): `index.html`, `style.css`, `app.js`, `geschichte.js`, `assets/`, `.nojekyll`, README.
3. In **Settings → Pages**, unter **Build and deployment** `Deploy from a branch` und Branch `main`, Ordner `/ (root)`, speichern.
4. Sobald die Seite veröffentlicht ist, die dort angezeigte HTTPS-Adresse öffnen und prüfen. Beispiel: https://DEINNAME.github.io/wichtelagentur-2027/
5. Erst auf der endgültigen Internetadresse den Wichtelmeister-Tresor erstellen und Einladungen erzeugen. QR-Codes/Links verwenden die aktuelle Adresse.
   
Die Familie benötigt kein GitHub-Konto. Erstelle KEINEN kostenpflichtigen Tarif. Die öffentliche Website und ihr Quellcode sind weltweit lesbar. Keine privaten Informationen hochladen!

## Wichtelmeister
- Oben rechts auf „Wichtelmeister“ klicken, ein einzigartiges Passwort ab mindestens 12 Zeichen wählen.
- Teilnehmer selbst eintragen. Das System vergibt eindeutige zufällige Wichtelnamen. Später hinzufügen, ändern oder entfernen; bestehende Zuordnungen bleiben unverändert.
- Brief/QR anzeigen, Link kopieren oder Einladung drucken. Jeden Brief nur persönlich verteilen.
- Nach Änderungen eine verschlüsselte JSON-Sicherung herunterladen. Sicherung **nie** bei GitHub hochladen. Bei Gerätewechsel oder gelöschten Browserdaten über „Sicherung wiederherstellen“ und das ursprüngliche Passwort öffnen.
- WhatsApp-Ankündigung im Verwaltungsbereich kopieren und selbst in die Familiengruppe schicken. Keine Chatbot-Verbindung und kein automatischer Versand.
- Nur der geheime Wichtelname ist in der Einladung enthalten, nicht der echte Name. Einladungen dienen der Alias-Enthüllung, nicht der verbindlichen Zuordnung von Geschenkempfängern.

## Geschichten ändern
`geschichte.js` enthält die Titel, Texte, freiwilligen Rätsel, Veröffentlichungsdaten und den Wichteltermin.
Diese Datei im GitHub-Repository editieren und committen. GitHub Pages veröffentlicht die Änderung erneut.
Vorgeplante Kapitel werden nach deutschem Kalenderdatum angezeigt. Achtung: Alle eingebauten Texte (auch zukünftige) und Lösungen sind im öffentlichen Quellcode sichtbar. Für wirklich geheime spätere Kapitel erst zum gewünschten Termin den Text hinzufügen. Die Besucher können alle öffentlichen Kapitel ohne Einladung lesen.
Der Countdown und Termin sind auf den 25. Dezember 2027 gesetzt; das Datum lässt sich in `geschichte.js` ändern.

## Datenschutz und Grenzen
- Der Webbrowser erzeugt Zufallsnamen und Links lokal. Echte Namen und die Zuordnung sind im Browser-Tresor mit AES-256-GCM und einem Passwortschlüssel (PBKDF2-SHA-256, 600.000 Iterationen, zufälliges Salt) verschlüsselt.
- Zugänge laufen vollständig im Browser; es gibt keine zentrale Anmeldung, keine Übertragung von Tresordaten und kein Tracking-Skript. Der Hoster kann gewöhnliche HTTP-Metadaten wie IP-Adressen verarbeiten.
- Einladungslinks sind **Bearer-Schlüssel**: Sie enthalten einen verschlüsselten Wichtelnamen plus Entschlüsselungsschlüssel im URL-Fragment (#), das nicht an den HTTP-Server gesendet wird. Jede Person mit dem Link kann den Namen sehen. Der tatsächliche Name steht nicht im Link. Der Brief ist kein passwortgeschütztes Benutzerkonto und nicht einmalig verwendbar.
- Da das System keinen Server besitzt, kann ein bereits verteilter Link nicht widerrufen werden. Bei Entfernen/Umbenennen wird nur der lokale Tresor geändert; für eine neue Identität eine neue Einladung erzeugen.
- Auf dem Gerät können Browsererweiterungen, Schadsoftware oder Personen mit Zugriff auf den geöffneten Tresor Daten lesen. Auch eine manipulierte neue Website-Version könnte Daten auslesen. Prüfe Aktualisierungen und halte deinen Browser aktuell. Dies ist keine unabhängig auditierte Sicherheitssoftware.
- Keine automatische Nachrichtenzustellung, kein Live-Chat, keine serverseitigen Teilnehmerdaten. Daten/Backups und persönliche Links nicht an Dritte weitergeben.
- Passwort kann nicht wiederhergestellt werden. Beim Browserwechsel, Löschen des Speichers oder Verlust des Geräts ist die lokale Datei ohne Sicherung verloren.

## Lokaler Test
Optional: Ordner in einem Terminal öffnen, `python3 -m http.server 8000` starten und http://localhost:8000 öffnen. Die Verschlüsselungsfunktionen setzen HTTPS oder einen lokalen sicheren Kontext voraus. Testdaten nur lokal.

## QR-Encoder
Lokal eingebundener QR-Code-Encoder aus qrcode-terminal, Vendor QRCode von Kazuhiko Arase (MIT; Details im Quellcode und assets/QR-LICENSE.txt). Keine Verbindung zu einem QR-Dienst.
