# TuX-Wetter für GNOME

TuX-Wetter **0.7.1** ist eine native GNOME-Shell-Erweiterung für GNOME 50 unter
Ubuntu 26.04.1. Die Wetterkarte verwendet die originalen TuX-Wetter-Symbole, zeigt das aktuelle Wetter,
gefühlt, Wind, Regenwahrscheinlichkeit, Luftfeuchtigkeit, sechs Stundenwerte, eine
Vorschau für fünf bis zehn zukünftige Tage mit Temperaturspanne und Niederschlag
sowie Sonnenzeiten und UV-Index.
Es handelt sich um einen GNOME-Fork des KDE-Widgets **TuX-Wetter 1.5 von
Mastertac**. Die Oberfläche und mehrsprachigen Warntexte folgen der eingestellten
Systemsprache (Deutsch oder Englisch).
Orte lassen sich über die Open-Meteo-Geocodierung suchen und speichern; Farbschema,
Temperatureinheit und Aktualisierungsintervall sind einstellbar.
Die Erweiterung prüft beim Laden, täglich im Hintergrund und in den Einstellungen auf neue
GitHub-Releases. Ein Update wird erst nach Bestätigung im Dialog heruntergeladen
und installiert. Nach Erfolg bietet ein Dialog das Abmelden an; anschließend
bitte wieder anmelden. Fehler werden angezeigt.
Auswählbar sind Open-Meteo, DWD ICON-D2 und MeteoSwiss ICON-CH2 (beide über
Open-Meteo), GeoSphere Austria sowie MET Norway / Yr. Die Anbieterauswahl und
die dazugehörigen Prognose-APIs bleiben unverändert. GeoSphere deckt den
erweiterten Alpenraum ab; seine Vorhersage-API ist eine Vorabversion.
Die Zahl der Vorhersagetage ab morgen ist zwischen 5 und 10 einstellbar.
Open-Meteo (automatisch) ermöglicht 10 zukünftige Tage, MET Norway bis
9 Tage im Voraus. DWD ICON-D2 bietet bis 48 Stunden, MeteoSwiss ICON-CH2
bis 120 Stunden und GeoSphere bis 60 Stunden; je nach Datenlage können
weniger Kalendertage verfügbar sein.

Die Erweiterung zeigt amtliche Warnungen von DWD, GeoSphere Austria und
MeteoSwiss. Die MeteoSwiss-Warnungen verwenden eine undokumentierte App-API,
die sich jederzeit ändern kann. Nicht erreichbare Quellen werden als
nicht verfügbar angezeigt. Desktop-Benachrichtigungen sind optional.
Zusätzliche, einzeln abschaltbare Anzeigen sind Mondphase/-zeiten, europäische
Luftqualität, sechs Pollenarten und eine 15-Minuten-Regenvorschau. Die
Vorhersagedaten werden lokal zwischengespeichert; Tageskarten öffnen eine
Temperaturkurve. Gespeicherte Orte lassen sich per Pfeiltasten, Mausrad oder
Pfeilen neben dem Ortsnamen wechseln. Per Rechtsklick auf das Panel-Symbol oder
die Wetterkarte öffnet sich ein Kontextmenü zum Kopieren ausgewählter Wetterwerte,
Prüfen auf Updates, Öffnen des GitHub-Projekts, Anzeigen von Informationen und
Einstellungen sowie zum Entfernen der Erweiterung nach Bestätigung. Fehlende
Werte sind nicht auswählbar; die Mondphase wird bei Bedarf nachgeladen.
Helle Karte und acht Farbschemata sind verfügbar.

Die optionale IP-Standortbestimmung ist standardmässig ausgeschaltet und sendet
die öffentliche IP an ipapi.co. Einstellungen liegen in GSettings/dconf und
überleben damit normale Erweiterungsupdates; zusätzlich liegt ein Skript für
den manuellen Export und Import bei (`scripts/tuxwetter-settings.sh`).

Eine Stationsmessung der nächstgelegenen Wetterstation ist noch nicht
integriert. Prognosewerte werden nicht als Messwerte ausgegeben. Der
Windhinweis basiert auf vorhergesagten Böen und ist keine amtliche Warnung.

## Änderungen in Version 0.7.1

Das neue Kontextmenü bietet das Kopieren ausgewählter Wetterwerte mit Symbolen,
Updateprüfung, Projektseite, Informationen, Einstellungen und Entfernen.
Der Ortsname steht zwischen den Pfeilen zum Ortswechsel.

## Änderungen in Version 0.6

Die Tagesvorschau lässt sich auf fünf bis zehn Tage einstellen; die verfügbare
Anzahl hängt vom Wetterdienst ab. Die automatische Updateprüfung startet
bereits beim Laden der Erweiterung.

## Änderungen in Version 0.5

Ein Klick auf „Mastertac“ im Versionshinweis öffnet die Releases des
ursprünglichen KDE-Widgets. Installations- und Updateanleitung verweisen auf
das aktuelle Release.

## Änderung in Version 0.4

Im Hauptfenster wird unten links die Versionsanzeige mit Fork-Hinweis angezeigt.

## Prüfen und paketieren

Im Projektordner:

```sh
glib-compile-schemas --strict --dry-run gnome-extension/schemas
gjs -m tests/weather.test.js
gjs -m tests/updates.test.js
gjs -m tests/providers.test.js
gjs -m tests/warnings.test.js
gjs -m tests/location.test.js
gjs -m tests/supplementary.test.js
gnome-extensions pack gnome-extension \
  --extra-source=weather.js \
  --extra-source=providers.js \
  --extra-source=warnings.js \
  --extra-source=location.js \
  --extra-source=errors.js \
  --extra-source=ui-language.js \
  --extra-source=background-update.js \
  --extra-source=update-service.js \
  --extra-source=supplementary.js \
  --extra-source=updates.js \
  --extra-source=stylesheet.css \
  --extra-source=LICENSE \
  --extra-source=icons \
  --extra-source=schemas \
  --out-dir latest-release \
  --force
mv 'latest-release/tuxwetter@tuxwetter.ch.shell-extension.zip' \
  'latest-release/tuxwetter@tuxwetter.ch-v0.7.1.shell-extension.zip'
```

Für Installation oder Update wird das ZIP von der
[Seite des aktuellen Releases (Latest Release)](https://github.com/19nkn80/Tux-Wetter-Gnome/releases/latest)
unter „Assets“ heruntergeladen. Für v0.7.1 lautet der Installationsbefehl:

```sh
gnome-extensions install --force "$HOME/Downloads/tuxwetter@tuxwetter.ch-v0.7.1.shell-extension.zip"
```

Bei einer neueren Version die Versionsnummer im Dateinamen entsprechend ändern.
Danach unter Wayland ab- und wieder anmelden, damit GNOME das Paket einliest.
Bei einer Neuinstallation die Extension anschliessend aktivieren:

```sh
gnome-extensions enable tuxwetter@tuxwetter.ch
```

Zum Aktualisieren denselben Installationsbefehl mit dem neuen ZIP ausführen und
danach ab- und wieder anmelden. Die Einstellungen öffnen sich über Extension
Manager oder mit:

```sh
gnome-extensions prefs tuxwetter@tuxwetter.ch
```

### Manuelles Update von Version 0.2

Version 0.2 und ältere Ausgaben von 0.4 erkennen den neuen ZIP-Dateinamen nicht.
Lade deshalb das
Installations-ZIP des [aktuellen Releases (Latest Release)](https://github.com/19nkn80/Tux-Wetter-Gnome/releases/latest)
unter „Assets“ in `Downloads` herunter und führe für v0.7.1 im Terminal aus:

```sh
gnome-extensions install --force "$HOME/Downloads/tuxwetter@tuxwetter.ch-v0.7.1.shell-extension.zip"
```

Bei einer neueren Version die Versionsnummer im Dateinamen anpassen. Danach
ab- und wieder anmelden. Einstellungen und Orte bleiben erhalten; zukünftige
Updates prüfen das aktuelle Release und vergleichen die Versionsnummern.
Bei neuen Releases werden ältere Installations-ZIPs von GitHub entfernt.

Ortsnamen werden weiterhin über Open-Meteo gesucht.
Die vollständigen Voraussetzungen und die Installationsanleitung stehen in der
[Projektanleitung](../README.md).
