// SPDX-FileCopyrightText: 2026 R.Bruns
// SPDX-License-Identifier: GPL-3.0-or-later

import {conditionForCode} from './weather.js';
import {airQualityLevel} from './supplementary.js';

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
    return `${spokenDegrees(converted)} ${fahrenheit ? 'Fahrenheit' : 'Celsius'}`;
}

function spokenDegrees(value) {
    const rounded = Math.round(value);
    const number = rounded === 1 ? 'ein' : rounded === -1 ? 'minus ein' : String(rounded);
    return `${number} Grad`;
}

function spokenClockNumber(value, beforeUhr = false) {
    const small = [
        'null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben',
        'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn',
        'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn',
    ];
    if (value === 1 && beforeUhr)
        return 'ein';
    if (value < 20)
        return small[value];
    const tens = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig'];
    const units = value % 10;
    return (units ? `${units === 1 ? 'ein' : small[units]}und` : '') +
        tens[Math.floor(value / 10)];
}

export function spokenTime(time) {
    const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
    if (!match)
        throw new Error(`Ungültige Uhrzeit: ${time}`);
    const hour = Number(match[1]);
    const minute = Number(match[2]);
    return `${spokenClockNumber(hour, true)} Uhr` +
        (minute === 0 ? '' : ` ${spokenClockNumber(minute)}`);
}

function spokenText(value) {
    return value.replace(/\b(?:[01]\d|2[0-3]):[0-5]\d\b/g, spokenTime);
}

function spokenDate(date) {
    const day = new Date(`${date}T12:00:00`);
    const weekday = new Intl.DateTimeFormat('de', {weekday: 'long'}).format(day);
    const month = new Intl.DateTimeFormat('de', {month: 'long'}).format(day);
    const number = day.getDate();
    const irregular = {1: 'erster', 3: 'dritter', 7: 'siebter', 8: 'achter'};
    const ordinal = irregular[number] ??
        `${spokenClockNumber(number)}${number < 20 ? 'ter' : 'ster'}`;
    return `${weekday}, ${ordinal} ${month}`;
}

export function weatherAnnouncement(place, forecast, fahrenheit, options = {}) {
    if (!forecast || !Number.isFinite(forecast.temperature))
        throw new Error('Für diesen Ort liegen noch keine Wetterdaten vor.');

    const sentences = [
        `Wetterbericht für ${place}.`,
        `${conditionForCode(forecast.code, forecast.isDay, 'de')}.`,
        `Aktuell ${spokenTemperature(forecast.temperature, fahrenheit)}.`,
    ];

    if (options.showFeelsLike && Number.isFinite(forecast.feelsLike))
        sentences.push(`Gefühlt ${spokenTemperature(forecast.feelsLike, fahrenheit)}.`);
    if (forecast.today) {
        sentences.push(
            `Heute höchstens ${spokenTemperature(forecast.today.high, fahrenheit)}, `
            + `mindestens ${spokenTemperature(forecast.today.low, fahrenheit)}.`);
    }
    if (Number.isFinite(forecast.wind)) {
        sentences.push(`Wind ${Math.round(forecast.wind)} Kilometer pro Stunde.`
            + (Number.isFinite(forecast.windDirection)
                ? ` Richtung ${spokenDegrees(forecast.windDirection)}.`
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
            + `gegen ${spokenTime(forecast.windWarning.time)}.`);
    }
    const upcomingHours = forecast.hours ?? [];
    if (upcomingHours.length) {
        sentences.push('Die nächsten Stunden: '
            + upcomingHours.map(hour =>
                `${spokenTime(hour.time)}: ${conditionForCode(hour.code, hour.isDay, 'de')}, `
                + spokenTemperature(hour.temperature, fahrenheit))
                .join('; ') + '.');
    }

    if (options.showDetails) {
        if (forecast.sunrise)
            sentences.push(`Sonnenaufgang um ${spokenTime(forecast.sunrise)}.`);
        if (forecast.sunset)
            sentences.push(`Sonnenuntergang um ${spokenTime(forecast.sunset)}.`);
        if (Number.isFinite(forecast.uvIndex))
            sentences.push(`UV-Index ${Math.round(forecast.uvIndex)}.`);
    }

    if (options.showMoon) {
        const moon = options.supplementary?.moon;
        if (moon) {
            sentences.push(`Mondphase: ${options.moonPhase}.`);
            if (moon.rise)
                sentences.push(`Mondaufgang um ${spokenTime(moon.rise)}.`);
            if (moon.set)
                sentences.push(`Monduntergang um ${spokenTime(moon.set)}.`);
        } else if (options.supplementaryErrors?.moon) {
            sentences.push(`Mondinformationen nicht verfügbar: ${options.supplementaryErrors.moon}.`);
        }
    }
    if (options.showAirQuality) {
        const air = options.supplementary?.air;
        if (air) {
            sentences.push(`Luftqualität: ${Math.round(air.aqi)}, ${airQualityLevel(air.aqi).labelDe}.`);
        } else if (options.supplementaryErrors?.air) {
            sentences.push(`Luftqualität nicht verfügbar: ${options.supplementaryErrors.air}.`);
        }
    }
    if (options.showRainDetails) {
        const rain = options.supplementary?.rain;
        if (rain) {
            sentences.push(rain.startsAt
                ? `Regen ab ${spokenTime(rain.startsAt)}.`
                : 'Kein Regen in den nächsten zwei Stunden.');
        } else if (options.supplementaryErrors?.rain) {
            sentences.push(`Regenvorschau nicht verfügbar: ${options.supplementaryErrors.rain}.`);
        }
    }

    if (forecast.days?.length) {
        sentences.push('Die Tagesvorhersage:');
        for (const day of forecast.days) {
            const details = [
                spokenDate(day.date),
                conditionForCode(day.code, true, 'de'),
                `Tiefsttemperatur ${spokenTemperature(day.low, fahrenheit)}`,
                `Höchsttemperatur ${spokenTemperature(day.high, fahrenheit)}`,
            ];
            if (Number.isFinite(day.precipitation))
                details.push(`Niederschlagswahrscheinlichkeit ${Math.round(day.precipitation)} Prozent`);
            if (day.precipitationSum > 0)
                details.push(`Niederschlag ${day.precipitationSum.toFixed(1).replace('.', ',')} Millimeter`);
            if (day.snowfall > 0)
                details.push(`Schneefall ${day.snowfall.toFixed(1).replace('.', ',')} Zentimeter`);
            sentences.push(`${details.join('. ')}.`);
            if (options.selectedForecastDate === day.date && forecast.hourlyByDate?.[day.date]?.length) {
                sentences.push('Temperaturverlauf: ' + forecast.hourlyByDate[day.date].map(hour =>
                    `${spokenTime(hour.time)} ${spokenTemperature(hour.temperature, fahrenheit)}`)
                    .join('; ') + '.');
            }
        }
    }

    if (options.error)
        sentences.push(`Wetterdaten konnten nicht geladen werden: ${options.error}.`);
    for (const {name, result, current} of options.warningResults ?? []) {
        if (result?.status === 'available' && result.warnings.length) {
            sentences.push(`Amtliche Wetterwarnungen für ${name}: `
                + result.warnings.map(warning => `${warning.title}, Stufe ${warning.level}`).join('. ') + '.');
        } else if (result?.status === 'available' && current) {
            sentences.push('Keine amtliche Warnung für diesen Ort.');
        } else if (result?.status === 'unavailable' || result?.status === 'unsupported') {
            sentences.push(`Warnstatus für ${name}: ${result.error}.`);
        }
    }
    return spokenText(sentences.join(' '));
}
