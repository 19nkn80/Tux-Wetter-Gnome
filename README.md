# TuX-Wetter für GNOME

Eine GNOME-Shell-Erweiterung mit einer Wetterkarte im Stil des ursprünglichen
KDE-Plasma-Widgets TuX-Wetter. Die Erweiterung verwendet Open-Meteo für aktuelle
Bedingungen, Stunden- und Tagesvorhersagen sowie die Ortssuche.
Sie ist ein Fork von `tux-wetter-1.5-kde_widget` von Mastertac.

## Version 0.5

Die Updatefunktion wurde komplett überarbeitet: Sie verwendet jetzt den Ordner
`latest-release` mit versioniertem Installationspaket. Die manuelle Updateprüfung
befindet sich in den Einstellungen. Der Name Mastertac auf der Wetterkarte
verlinkt zu den Releases des ursprünglichen Projekts. Die Ortssuche und
Standortübernahme sind untereinander angeordnet; bei einer neuen Suche werden
der Suchbegriff und vorherige Treffer zurückgesetzt. Ortsänderungen lösen
eine gebündelte Wetteraktualisierung aus.

## Voraussetzungen

- GNOME Shell 46 oder kompatibel (getestet unter Zorin OS 18.1)
- GJS und die GNOME-Shell-Bibliotheken
- libsoup 3 für Wetter- und Geocoding-Anfragen
- `glib-compile-schemas` und `gnome-extensions` zum Prüfen und Installieren

Die GNOME-Shell stellt die UI-Bibliotheken `St` und `Clutter` bereit. GTK 4 und
libadwaita werden für das Einstellungsfenster verwendet.

## Prüfen und paketieren

```sh
glib-compile-schemas --strict --dry-run gnome-extension/schemas
gjs -m tests/weather.test.js
gjs -m tests/update.test.js
gjs -m tests/render.test.js
gnome-extensions pack gnome-extension \
  --extra-source=weather.js \
  --extra-source=update.js \
  --extra-source=LICENSE \
  --extra-source=icons \
  --out-dir latest-release \
  --force
mv latest-release/tuxwetter@tuxwetter.ch.shell-extension.zip \
  latest-release/tuxwetter@tuxwetter.ch-v0.5.shell-extension.zip
cp gnome-extension/metadata.json latest-release/metadata.json
sh tests/release.test.sh
```

Im Ordner `latest-release` liegen die Metadaten und das aktuelle versionierte
Installationspaket. Bei einer neuen Version müssen die Versionsnummer in den
Metadaten und im Paketnamen übereinstimmen und alte ZIP-Dateien aus diesem
Ordner entfernt werden.

## Installieren

Eine ausführliche Anleitung für GNOME mit Voraussetzungen, Download und
Fehlerhilfe steht in [Anleitung-GNOME-Installation.md](Anleitung-GNOME-Installation.md).
Das Paket enthält Version 0.5.

```sh
gnome-extensions install --force ./latest-release/tuxwetter@tuxwetter.ch-v0.5.shell-extension.zip
gnome-extensions enable tuxwetter@tuxwetter.ch
```

**Umstieg von 0.2:** Das Update auf 0.5 muss einmalig manuell installiert
werden. Die alte Updatefunktion erwartet einen nicht mehr vorhandenen
ZIP-Dateinamen und kann dieses Update nicht selbst installieren.

Die Erweiterung erscheint im Panel. Einstellungen lassen sich über Extension
Manager oder mit `gnome-extensions prefs tuxwetter@tuxwetter.ch` öffnen. Bei
Aktualisierungen in einer Wayland-Sitzung kann ein Ab- und Anmelden nötig sein,
damit GNOME den neuen JavaScript-Code lädt.

## Updates

Die Erweiterung prüft kurz nach dem Start und danach täglich den Ordner
`latest-release` im GitHub-Branch `Zorin181`. Sie liest Metadaten und das
versionierte ZIP aus demselben GitHub-Commit, damit beide zusammenpassen.
Eine neuere Version wird in einem Dialog mit **Update** und **Abbrechen**
angeboten und erst nach Bestätigung installiert. Fehler werden angezeigt und
im GNOME-Shell-Protokoll vermerkt.
Unter **Einstellungen → Programm-Updates → Auf Updates prüfen** lässt sich
die Prüfung manuell starten; das Ergebnis erscheint als GNOME-Mitteilung.
Die Erweiterung muss dafür aktiv und die installierte Version geladen sein.

Nach der Installation ist unter Wayland gegebenenfalls Ab- und Anmelden nötig,
um den neuen Code zu laden. Dies geschieht nicht automatisch; offene Programme
bleiben bis zum regulären Abmelden erhalten. Die Prüfung sendet eine Anfrage an
GitHub.

## Inhalt

- `gnome-extension/`: Erweiterung, Einstellungen, Wetterparser, Schema und Symbole
- `tests/`: Tests für Wetterdaten, Wettercodes und Ortssuche
- `latest-release/`: Metadaten und aktuelles versioniertes Erweiterungspaket

Wetterdaten und Ortsnamen werden direkt von Open-Meteo abgerufen. Der berechnete
Windhinweis ist keine amtliche Warnung.
