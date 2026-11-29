// SPDX-FileCopyrightText: 2026 R.Bruns
// SPDX-License-Identifier: GPL-3.0-or-later

import GLib from 'gi://GLib';

const [, bytes] = GLib.file_get_contents('gnome-extension/extension.js');
const source = new TextDecoder().decode(bytes);
const start = source.indexOf('    _render() {');
const end = source.indexOf('    _addCurrentWeather(', start);
if (start < 0 || end < 0)
    throw new Error('Could not find render methods');

const buttons = [];
class Actor {
    constructor(properties = {}) {
        Object.assign(this, properties);
    }

    add_child() {}
    add_style_class_name() {}
    set_child() {}
    connect() {}
}
class Button extends Actor {
    constructor(properties) {
        super(properties);
        if (typeof properties.accessible_name !== 'string' || !properties.accessible_name)
            throw new Error('Button must have an accessible name');
        buttons.push(properties.accessible_name);
    }
}
const St = {BoxLayout: Actor, Button, Icon: Actor, Label: Actor};
const PopupMenu = {PopupBaseMenuItem: Actor};
const Clutter = {ActorAlign: {START: 0}};
const Render = new Function('St', 'PopupMenu', 'Clutter', 'text', 'isGerman',
    `return class {${source.slice(start, end)}};`)(
    St, PopupMenu, Clutter, (german, _english) => german, () => true);

for (const count of [0, 1, 2]) {
    buttons.length = 0;
    const extension = Object.assign(new Render(), {
        _button: {menu: {removeAll() {}, addMenuItem() {}}},
        _settings: {
            get_boolean: () => false,
            get_string: key => key === 'location-name' ? 'Berlin' : 'violett',
        },
        _temperature: {},
        _icon: {},
        _forecast: null,
        _error: null,
        _lastUpdated: null,
        metadata: {'version-name': '0.5'},
        _getPlaces: () => Array(count).fill({}),
        _placeIndex: () => 0,
    });
    extension._render();
    if (count > 1 &&
        (!buttons.includes('Vorheriger Ort') || !buttons.includes('Nächster Ort')))
        throw new Error('Location navigation buttons must have accessible names');
}

print('render tests passed');
