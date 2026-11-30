# TuX-Wetter für GNOME – Sprachversion 0.1 Beta

Eine GNOME-Shell-Erweiterung für Wetterdaten mit eigener deutscher
Vorlesefunktion. Diese Beta basiert auf TuX-Wetter für GNOME und ist ein Fork
des KDE-Plasma-Widgets **TuX-Wetter 1.5 von Mastertac**.
Das Originalprojekt: [Mastertac2000/tux-wetter](https://github.com/Mastertac2000/tux-wetter).

Die Beta ist für Ubuntu 26.04.1 mit GNOME Shell 50 vorgesehen und wurde mit
GNOME Shell 50.1 getestet. Die Vorlesefunktion verwendet die kostenlose
Piper-Stimme [Thorsten-Voice CC0](https://huggingface.co/Thorsten-Voice/Piper-Thorsten-CC0)
und PipeWire direkt, unabhängig von Orca und Speech Dispatcher. Sie liest
Wetterdaten vor, ersetzt aber keinen vollständigen Screenreader. Die
Vorleseschaltfläche erscheint bei deutscher Systemsprache.

## Schritt für Schritt installieren

**Wichtig:** Die Beta verwendet dieselbe Erweiterungskennung wie die stabile
TuX-Wetter-Version. Die Installation ersetzt eine vorhandene TuX-Wetter-Extension;
ein paralleler Betrieb ist nicht möglich. Einstellungen und gespeicherte Orte
bleiben in dconf erhalten. Auf Wayland ist nach der Installation eine Ab- und
Anmeldung erforderlich.

### 1. Voraussetzungen installieren

Eine Internetverbindung wird für Downloads und Wetterdaten benötigt. Terminal
öffnen und ausführen:

```sh
sudo apt update
sudo apt install git wget python3-venv gnome-shell gnome-shell-extension-prefs \
  gjs gir1.2-soup-3.0 gir1.2-gtk-4.0 gir1.2-adw-1 pipewire-bin
gnome-shell --version
```

Die angezeigte GNOME-Shell-Version muss zur unterstützten Hauptversion 50
gehören. Piper benötigt zusätzlich freien Speicherplatz für die Python-Pakete
und die etwa 64 MB große Stimme.

### 2. Beta herunterladen und installieren

```sh
git clone --branch Gnome-50.1-speech-beta --single-branch \
  https://github.com/19nkn80/Tux-Wetter-Gnome.git "$HOME/tux-wetter-speech-beta"
gnome-extensions install --force \
  "$HOME/tux-wetter-speech-beta/latest-release/tuxwetter@tuxwetter.ch-v0.1-beta.shell-extension.zip"
```

Falls der Zielordner bereits existiert, bitte einen anderen Ordnernamen
verwenden oder einen vorhandenen Beta-Klon nach Prüfung mit `git pull`
aktualisieren. Das GitHub-Quellcode-Archiv ist kein installierbares
Extension-Paket.

### 3. Piper und Stimme einrichten

Diese Schritte sind nur für die Vorlesefunktion erforderlich. Piper und die
Stimme werden nicht von der Erweiterung heruntergeladen. Die folgenden Befehle
legen Piper benutzerlokal an und verändern keine Speech-Dispatcher- oder
Orca-Einstellungen.

Falls `~/.local/share/piper-venv` oder bereits eine Stimme mit diesem Namen
existiert, diese nicht ungeprüft überschreiben. Ist Piper dort bereits
eingerichtet, diesen Abschnitt überspringen und mit dem Test fortfahren.
Andernfalls:

```sh
python3 -m venv "$HOME/.local/share/piper-venv"
"$HOME/.local/share/piper-venv/bin/python" -m pip install 'piper-tts==1.8.0'
mkdir -p "$HOME/.local/share/piper-voices"
wget -nc -P "$HOME/.local/share/piper-voices" \
  https://huggingface.co/Thorsten-Voice/Piper-Thorsten-CC0/resolve/main/onnx/de_DE-thorsten_cc0-medium.onnx
wget -nc -P "$HOME/.local/share/piper-voices" \
  https://huggingface.co/Thorsten-Voice/Piper-Thorsten-CC0/resolve/main/onnx/de_DE-thorsten_cc0-medium.onnx.json
```

Das Modell und die JSON-Datei müssen beide unter
`~/.local/share/piper-voices/` liegen. `wget -nc` überschreibt vorhandene
Dateien nicht; bei einem unvollständigen Download die betreffende Datei vor
einem erneuten Versuch prüfen.

### 4. Abmelden, anmelden und aktivieren

Melde dich über das Systemmenü ab und wieder an. Aktiviere die Erweiterung:

```sh
gnome-extensions enable tuxwetter@tuxwetter.ch
gnome-extensions prefs tuxwetter@tuxwetter.ch
```

Wähle in den Einstellungen einen Ort und gegebenenfalls einen Wetterdienst.
Öffne anschließend TuX-Wetter im GNOME-Panel und klicke auf den Lautsprecher
rechts neben der Aktualisierungszeit. Ein erneuter Klick stoppt die Ansage.

### 5. Vorlesefunktion prüfen

Falls keine Ausgabe erfolgt, prüfe, ob PipeWire aktiv ist und die oben genannten
Piper-Dateien vorhanden sind. Mit diesem Test kann die Ausgabe direkt geprüft
werden:

```sh
set -o pipefail
printf 'Wetterbericht. Aktuell ein Grad Celsius. Sonnenuntergang um sechzehn Uhr drei.\n' |
  "$HOME/.local/share/piper-venv/bin/piper" \
    --model "$HOME/.local/share/piper-voices/de_DE-thorsten_cc0-medium.onnx" \
    --output-raw |
  pw-play --raw --rate 22050 --channels 1 --format s16 -
```

Die Ausgabe verwendet das aktive Standard-Audiogerät. Die installierte Stimme
ist für die angegebenen 22050 Hz vorgesehen.

## Funktionen

- Aktuelle Wetterwerte, sechs Stundenwerte und eine Fünf-Tages-Vorschau.
- Vorlesen von Wetterwerten, Uhrzeiten, Warnungen und aktivierten Zusatzdaten;
  ein geöffneter Temperaturverlauf wird ebenfalls angesagt.
- Open-Meteo, DWD ICON-D2 und MeteoSwiss ICON-CH2 über Open-Meteo, GeoSphere
  Austria sowie MET Norway / Yr. Regionale Modelle sind räumlich begrenzt.
- Amtliche Warnungen für Deutschland, Österreich und die Schweiz; die
  MeteoSwiss-Schnittstelle ist inoffiziell und kann sich ändern. Die Anzeige
  ersetzt keine amtlichen Warn-Apps.
- Optional Mondphase, Luftqualität und Regenvorschau; gespeicherte Orte,
  Farbschemata und Temperatureinheit sind einstellbar.
- Orca-Beschriftungen und Tastaturbedienung bleiben unabhängig von der eigenen
  Vorlesefunktion nutzbar.

Open-Meteo ist in der kostenlosen API nur für nicht-kommerzielle Nutzung
vorgesehen. GeoSphere-Daten stehen unter CC BY 4.0; bei MET Norway gelten
CC BY 4.0 und NLOD 2.0. Der berechnete Böenhinweis ist keine amtliche Warnung.
Die optionale IP-Standortbestimmung ist standardmäßig ausgeschaltet und sendet
bei Aktivierung die öffentliche IP-Adresse an ipapi.co.

## Updates und Rückkehr zur stabilen Version

Die Erweiterung prüft beim Laden und danach täglich den Ordner
`latest-release` im Beta-Branch. Eine neuere Beta wird zum Installieren
angeboten; installiert wird erst nach Bestätigung. Auch unter Einstellungen
kann die Prüfung gestartet werden. Ein stabiles Release wird nicht als
Beta-Update angeboten. Metadaten und ZIP werden demselben GitHub-Commit
entnommen, das ZIP wird vor der Installation auf Größe und SHA-256-Prüfsumme
geprüft. Danach ist ein Ab- und Anmelden nötig. Bei fehlgeschlagener Prüfung
oder Installation wird ein Fehler angezeigt.

Wer die frühere 0.1 Beta ohne diese Updateprüfung installiert hat, muss diese
Ausgabe einmalig nach der Installationsanleitung oben manuell installieren.
Erst die neu installierte Ausgabe kann zukünftige Beta-Updates erkennen.
Für jede neue Beta müssen `update-version`, `version-name` und `version` in
den Extension-Metadaten erhöht und das ZIP und die zugehörigen Metadaten mit
Paketname, Größe und SHA-256 in `latest-release` gemeinsam aktualisiert werden.

Zur stabilen Version das Installations-ZIP des
[aktuellen Releases](https://github.com/19nkn80/Tux-Wetter-Gnome/releases/latest)
herunterladen und mit `gnome-extensions install --force DATEINAME` installieren.
Anschließend ab- und wieder anmelden. Piper und die Stimme bleiben dabei auf
dem System und können bei Bedarf getrennt entfernt werden.

## Entwicklung und Tests

Im Projektordner:

```sh
glib-compile-schemas --strict --dry-run gnome-extension/schemas
for test in tests/*.test.js; do gjs -m "$test" || break; done
```

Die Erweiterung liegt in `gnome-extension/`, die Tests in `tests/`. Der
Installationsweg und die verwendeten Paketquellen sind in dieser Anleitung
beschrieben. Quellcode und Erweiterung stehen unter GPL-3.0-or-later; die
Piper-Stimme wird vom Anbieter unter CC0 bereitgestellt.
