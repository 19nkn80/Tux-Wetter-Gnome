import {piperCommand, playbackCommand, weatherAnnouncement} from '../gnome-extension/speech.js';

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
    windWarning: {gust: 50, time: '14:00'},
    hours: [
        {time: '09:00', code: 3, isDay: true, temperature: 8.2},
        {time: '10:00', code: 2, isDay: true, temperature: 8.5},
    ],
};

const celsius = weatherAnnouncement('Zürich', forecast, false, [{level: 2}]);
assert(celsius.includes('Wetterbericht für Zürich') &&
    celsius.includes('8 Grad Celsius') &&
    celsius.includes('Gefühlt 6 Grad Celsius') &&
    celsius.includes('Heute höchstens 10 Grad Celsius, mindestens 4 Grad Celsius') &&
    celsius.includes('Amtliche Wetterwarnung Stufe 2') &&
    celsius.includes('Die nächsten Stunden'),
'German announcement should summarize current, daily and warning information');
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
    !fahrenheit.includes('Amtliche Wetterwarnung'),
'Announcement should convert temperatures and omit absent official warnings');

let rejectedMissingForecast = false;
try {
    weatherAnnouncement('Zürich', null, false);
} catch {
    rejectedMissingForecast = true;
}
assert(rejectedMissingForecast, 'announcement should reject missing forecast data');

print('speech tests passed');
