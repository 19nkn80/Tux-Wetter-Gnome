// SPDX-FileCopyrightText: 2026 R.Bruns
// SPDX-License-Identifier: GPL-3.0-or-later

import {conditionForCode} from './weather.js';

export function piperCommand(home) {
    return [
        `${home}/.local/share/piper-venv/bin/piper`,
        '--model', `${home}/.local/share/piper-voices/de_DE-thorsten_cc0-medium.onnx`,
        '--output-raw',
    ];
}

export function playbackCommand() {
    return [
        'pw-play', '--raw', '--rate', '22050', '--channels', '1',
        '--format', 's16', '-',
    ];
}

function spokenTemperature(value, fahrenheit) {
    const converted = fahrenheit ? value * 9 / 5 + 32 : value;
    return `${Math.round(converted)} Grad ${fahrenheit ? 'Fahrenheit' : 'Celsius'}`;
}

export function weatherAnnouncement(place, forecast, fahrenheit, warnings = []) {
    if (!forecast || !Number.isFinite(forecast.temperature))
        throw new Error('Für diesen Ort liegen noch keine Wetterdaten vor.');

    const sentences = [
        `Wetterbericht für ${place}.`,
        `${conditionForCode(forecast.code, forecast.isDay, 'de')}.`,
        `Aktuell ${spokenTemperature(forecast.temperature, fahrenheit)}.`,
    ];

    if (Number.isFinite(forecast.feelsLike))
        sentences.push(`Gefühlt ${spokenTemperature(forecast.feelsLike, fahrenheit)}.`);
    if (forecast.today) {
        sentences.push(
            `Heute höchstens ${spokenTemperature(forecast.today.high, fahrenheit)}, `
            + `mindestens ${spokenTemperature(forecast.today.low, fahrenheit)}.`);
    }
    if (Number.isFinite(forecast.wind)) {
        sentences.push(`Wind ${Math.round(forecast.wind)} Kilometer pro Stunde.`
            + (Number.isFinite(forecast.windDirection)
                ? ` Richtung ${Math.round(forecast.windDirection)} Grad.`
                : ''));
    }
    if (Number.isFinite(forecast.precipitation))
        sentences.push(
            `Niederschlagswahrscheinlichkeit ${Math.round(forecast.precipitation)} Prozent.`);
    if (Number.isFinite(forecast.humidity))
        sentences.push(`Luftfeuchtigkeit ${Math.round(forecast.humidity)} Prozent.`);
    if (forecast.windWarning) {
        sentences.push(
            `Windhinweis: Böen bis ${forecast.windWarning.gust} Kilometer pro Stunde, `
            + `gegen ${forecast.windWarning.time}.`);
    }
    if (warnings.length) {
        const level = Math.max(...warnings.map(warning => warning.level));
        sentences.push(`Amtliche Wetterwarnung Stufe ${level}.`);
    }
    const upcomingHours = forecast.hours?.slice(0, 3) ?? [];
    if (upcomingHours.length) {
        sentences.push('Die nächsten Stunden: '
            + upcomingHours.map(hour =>
                `${hour.time} Uhr ${conditionForCode(hour.code, hour.isDay, 'de')}, `
                + spokenTemperature(hour.temperature, fahrenheit))
                .join('; ') + '.');
    }

    return sentences.join(' ');
}
