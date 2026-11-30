import {piperCommand, playbackCommand, spokenTime, weatherAnnouncement} from '../gnome-extension/speech.js';

function assert(condition, message) {
    if (!condition)
        throw new Error(message);
}

const forecast = {
    code: 3,
    isDay: true,
    temperature: 8.2,
    feelsLike: 6.1,
    today: {high: 10, low: 4},
    wind: 12,
    windDirection: 240,
    precipitation: 20,
    humidity: 70,
    windWarning: {gust: 50, time: '14:05'},
    sunrise: '07:05',
    sunset: '16:30',
    uvIndex: 2,
    hours: Array.from({length: 6}, (_, i) =>
        ({time: `${String(i + 9).padStart(2, '0')}:00`, code: 3, isDay: true, temperature: 8})),
    days: Array.from({length: 5}, (_, i) => ({
        date: `2026-12-0${i + 1}`, code: 61, high: 10, low: 0,
        precipitation: 70, precipitationSum: 2.4, snowfall: i === 4 ? 1.5 : 0,
    })),
    hourlyByDate: {'2026-12-01': [{time: '09:00', temperature: 3}]},
};

const options = {
    showFeelsLike: true,
    showDetails: true,
    showMoon: true,
    showAirQuality: true,
    showRainDetails: true,
    moonPhase: 'Vollmond',
    supplementary: {
        moon: {rise: '00:05', set: '06:00'},
        air: {aqi: 18},
        rain: {startsAt: '09:15'},
    },
    warningResults: [
        {name: 'Zürich', current: true, result: {status: 'available', warnings: [
            {title: 'Sturm ab 09:00', level: 2},
        ]}},
        {name: 'Bern', current: false, result: {status: 'unavailable', error: 'Dienst nicht erreichbar'}},
    ],
    selectedForecastDate: '2026-12-01',
    source: 'Open-Meteo',
    updated: '08:09',
    placePosition: {index: 1, total: 3},
    version: '0.5',
    locationError: 'Standortfehler',
};
const celsius = weatherAnnouncement('Zürich', forecast, false, options);
assert(celsius.includes('Wetterbericht für Zürich') &&
    celsius.includes('8 Grad Celsius') &&
    celsius.includes('Gefühlt 6 Grad Celsius') &&
    celsius.includes('Heute höchstens 10 Grad Celsius, mindestens 4 Grad Celsius') &&
    celsius.includes('Sturm ab neun Uhr, Stufe 2') &&
    celsius.includes('Die nächsten Stunden') && celsius.includes('vierzehn Uhr: Bedeckt'),
'German announcement should summarize current, daily and warning information');
assert(spokenTime('09:00') === 'neun Uhr' &&
    spokenTime('00:05') === 'null Uhr fünf' &&
    spokenTime('01:01') === 'ein Uhr eins' &&
    spokenTime('16:03') === 'sechzehn Uhr drei' &&
    spokenTime('23:30') === 'dreiundzwanzig Uhr dreißig' &&
    spokenTime('21:59') === 'einundzwanzig Uhr neunundfünfzig' &&
    celsius.includes('gegen vierzehn Uhr fünf') &&
    celsius.includes('Sonnenaufgang um sieben Uhr fünf') &&
    celsius.includes('Mondaufgang um null Uhr fünf') &&
    celsius.includes('Regen ab neun Uhr fünfzehn') &&
    !/\b\d{2}:\d{2}\b/.test(celsius),
'Times throughout the announcement should be phrased as clock times');
assert(celsius.includes('Dienstag, erster Dezember') &&
    celsius.includes('Samstag, fünfter Dezember') &&
    celsius.includes('Niederschlag 2,4 Millimeter') &&
    celsius.includes('Schneefall 1,5 Zentimeter') &&
    celsius.includes('Temperaturverlauf: neun Uhr 3 Grad Celsius'),
'All five days and the selected temperature curve should be announced');
assert(celsius.includes('Mondphase: Vollmond') &&
    celsius.includes('Luftqualität: 18, Gut') &&
    celsius.includes('Warnstatus für Bern: Dienst nicht erreichbar'),
'Visible supplementary data and warnings should be announced');
assert(!/Datenquelle|Open-Meteo|aktualisiert|Bedienelemente|Einstellungen|Version|Mastertac|Ort 1 von 3|Standortfehler|Ausgewählte Temperatureinheit/.test(celsius),
    'Non-weather information should not be announced');
const ordinalDays = [
    ['2026-12-01', 'erster'], ['2026-12-02', 'zweiter'],
    ['2026-12-03', 'dritter'], ['2026-12-07', 'siebter'],
    ['2026-12-08', 'achter'], ['2026-12-19', 'neunzehnter'],
    ['2026-12-20', 'zwanzigster'], ['2026-12-21', 'einundzwanzigster'],
    ['2026-12-30', 'dreißigster'], ['2026-12-31', 'einunddreißigster'],
];
for (const [date, ordinal] of ordinalDays) {
    const announcement = weatherAnnouncement('Test', {
        temperature: 1, code: 0, isDay: true,
        days: [{date, code: 0, low: 0, high: 1}],
    }, false);
    assert(announcement.includes(`${ordinal} Dezember`),
        `Date ${date} should use the ordinal ${ordinal}`);
}
const singular = weatherAnnouncement('Test', {
    temperature: 1.2, code: 0, isDay: true,
    feelsLike: -1, wind: 5, windDirection: 1,
    today: {high: 1, low: -1},
    hours: [{time: '16:03', code: 0, isDay: true, temperature: 1}],
    days: [{date: '2026-12-01', code: 0, high: 1, low: -1}],
}, false, {showFeelsLike: true});
assert(singular.includes('Aktuell ein Grad Celsius') &&
    singular.includes('Gefühlt minus ein Grad Celsius') &&
    singular.includes('Richtung ein Grad') &&
    singular.includes('sechzehn Uhr drei: Sonnig, ein Grad Celsius') &&
    singular.includes('Tiefsttemperatur minus ein Grad Celsius') &&
    singular.includes('Höchsttemperatur ein Grad Celsius'),
'Singular positive and negative degrees should use ein across all weather fields');
const fahrenheitSingular = weatherAnnouncement('Test', {
    temperature: -17.2, code: 0, isDay: true,
}, true);
assert(fahrenheitSingular.includes('ein Grad Fahrenheit'),
'Singular degrees should be based on the converted and rounded temperature');
const command = piperCommand('/home/test user');
assert(command[0] === '/home/test user/.local/share/piper-venv/bin/piper' &&
    command.includes('/home/test user/.local/share/piper-voices/de_DE-thorsten_cc0-medium.onnx') &&
    command.includes('--output-raw'),
'Piper command should use the local voice and generate raw audio without a shell');
assert(playbackCommand().join(' ') ===
    'pw-play --raw --rate 22050 --channels 1 --format s16 -',
'PipeWire playback must match the voice audio format');

const fahrenheit = weatherAnnouncement('Zürich', forecast, true);
assert(fahrenheit.includes('47 Grad Fahrenheit') &&
    fahrenheit.includes('50 Grad Fahrenheit') &&
    !fahrenheit.includes('Amtliche Wetterwarnung') &&
    !fahrenheit.includes('Gefühlt') && !fahrenheit.includes('Sonnenaufgang') &&
    !fahrenheit.includes('Mondphase') && !fahrenheit.includes('Luftqualität') &&
    !fahrenheit.includes('Regen ab') && !fahrenheit.includes('Temperaturverlauf'),
'Announcement should convert temperatures and omit disabled details and closed curves');

const unavailable = weatherAnnouncement('Zürich', forecast, false, {
    showMoon: true, showRainDetails: true, showAirQuality: true,
    supplementaryErrors: {moon: 'Fehler Mond', rain: 'Fehler Regen', air: 'Fehler Luft'},
    warningResults: [{name: 'Zürich', current: true,
        result: {status: 'available', warnings: []}}],
});
assert(unavailable.includes('Mondinformationen nicht verfügbar: Fehler Mond') &&
    unavailable.includes('Regenvorschau nicht verfügbar: Fehler Regen') &&
    unavailable.includes('Luftqualität nicht verfügbar: Fehler Luft') &&
    unavailable.includes('Keine amtliche Warnung'),
'Displayed unavailable data and clear warning status should be announced');

let rejectedMissingForecast = false;
try {
    weatherAnnouncement('Zürich', null, false);
} catch {
    rejectedMissingForecast = true;
}
assert(rejectedMissingForecast, 'announcement should reject missing forecast data');

print('speech tests passed');
