#!/bin/sh
set -eu

metadata=latest-release/metadata.json
version=$(gjs -c "const {GLib} = imports.gi; const [, data] = GLib.file_get_contents('$metadata'); print(JSON.parse(new TextDecoder().decode(data))['version-name']);")
archive="latest-release/tuxwetter@tuxwetter.ch-v${version}.shell-extension.zip"

test -f "$archive"
test "$(find latest-release -maxdepth 1 -name '*.zip' -type f | wc -l)" -eq 1
cmp gnome-extension/metadata.json "$metadata"
unzip -tqq "$archive"

for source in gnome-extension/extension.js gnome-extension/prefs.js gnome-extension/update.js \
    gnome-extension/weather.js gnome-extension/metadata.json gnome-extension/stylesheet.css \
    gnome-extension/LICENSE gnome-extension/schemas/org.gnome.shell.extensions.tuxwetter.gschema.xml \
    gnome-extension/icons/*.svg; do
    file=${source#gnome-extension/}
    unzip -p "$archive" "$file" | cmp - "$source"
done

echo 'release tests passed'
