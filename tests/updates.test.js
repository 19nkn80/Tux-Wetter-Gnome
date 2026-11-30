// SPDX-FileCopyrightText: 2026 R.Bruns
// SPDX-License-Identifier: GPL-3.0-or-later

import GLib from 'gi://GLib';
import {compareVersions, isSpeechBeta, newerRelease, releaseRequestHeaders, speechBetaUpdate} from '../gnome-extension/updates.js';
import {displayError} from '../gnome-extension/errors.js';
import {isGerman, text} from '../gnome-extension/ui-language.js';
import {updateAsset, validateInstalledMetadata} from '../gnome-extension/update-service.js';

function assert(condition, message) {
    if (!condition)
        throw new Error(message);
}

assert(isGerman('de_DE.UTF-8') && isGerman('de-CH'),
    'German system locale variants should be recognized');
assert(!isGerman('en_US.UTF-8') && !isGerman('fr_FR.UTF-8'),
    'non-German system locales should use the English interface');
assert(text('Deutsch', 'English', 'de_DE.UTF-8') === 'Deutsch' &&
    text('Deutsch', 'English', 'en_US.UTF-8') === 'English',
    'interface text should follow the system locale');
assert(displayError(new Error('HTTP-Fehler 403')) === 'HTTP-Fehler 403',
    'known errors should retain their German details');
assert(displayError(new SyntaxError('unexpected token')).startsWith('Technischer Fehler'),
    'runtime errors should not expose untranslated diagnostics in the interface');
assert(releaseRequestHeaders('0.2')['User-Agent'].includes('TuXWetterGnome/0.2'),
    'GitHub requests must identify the installed extension version');
assert(isSpeechBeta({'update-channel': 'speech-beta'}) &&
    !isSpeechBeta({}) && !isSpeechBeta({'update-channel': 'stable'}),
    'speech beta should use its own update channel');
const betaInstalled = {
    uuid: 'tuxwetter@tuxwetter.ch', 'shell-version': ['50'],
    'version-name': '0.1 Beta', 'update-version': '0.1',
    'update-channel': 'speech-beta',
};
const betaLatest = {
    ...betaInstalled, 'version-name': '0.2 Beta', 'update-version': '0.2',
    package: {name: 'tuxwetter@tuxwetter.ch-v0.2-beta.shell-extension.zip',
        size: 1024, sha256: 'b'.repeat(64)},
};
const commit = 'c'.repeat(40);
const betaUpdate = speechBetaUpdate(betaLatest, betaInstalled, commit);
assert(betaUpdate?.version === '0.2 Beta' && betaUpdate.updateVersion === '0.2' &&
    betaUpdate.downloadUrl.includes(`/${commit}/latest-release/`) &&
    betaUpdate.checksum === 'b'.repeat(64),
'Beta updates must use a pinned commit and a verified beta package');
assert(speechBetaUpdate({...betaLatest, 'version-name': '0.1 Beta',
    'update-version': '0.1'}, betaInstalled, commit) === null,
'Current beta must not trigger an update');
for (const [candidate, candidateCommit] of [
    [betaLatest, 'main'],
    [{...betaLatest, uuid: 'other'}, commit],
    [{...betaLatest, 'shell-version': ['46']}, commit],
    [{...betaLatest, 'update-channel': 'stable'}, commit],
    [{...betaLatest, 'version-name': '0.3 Beta'}, commit],
    [{...betaLatest, package: {...betaLatest.package, name: '../update.zip'}}, commit],
    [{...betaLatest, package: {...betaLatest.package, sha256: 'invalid'}}, commit],
    [{...betaLatest, package: {...betaLatest.package, size: 21 * 1024 * 1024}}, commit],
]) {
    let rejected = false;
    try {
        speechBetaUpdate(candidate, betaInstalled, candidateCommit);
    } catch {
        rejected = true;
    }
    assert(rejected, 'incompatible or unsafe beta metadata must be rejected');
}
validateInstalledMetadata(betaLatest, '0.2 Beta', 'speech-beta', '0.2');
let rejectedBetaInstallation = false;
try {
    validateInstalledMetadata({...betaLatest, 'update-channel': 'stable'}, '0.2 Beta', 'speech-beta', '0.2');
} catch {
    rejectedBetaInstallation = true;
}
assert(rejectedBetaInstallation, 'installed beta update must retain its beta channel');
const [, betaMetadataBytes] = GLib.file_get_contents('latest-release/metadata.json');
const betaManifest = JSON.parse(new TextDecoder().decode(betaMetadataBytes));
const [, extensionMetadataBytes] = GLib.file_get_contents('gnome-extension/metadata.json');
const extensionMetadata = JSON.parse(new TextDecoder().decode(extensionMetadataBytes));
for (const key of ['uuid', 'version-name', 'update-version', 'update-channel']) {
    assert(betaManifest[key] === extensionMetadata[key],
        `published beta metadata should match extension metadata: ${key}`);
}
const [, betaPackage] = GLib.file_get_contents(`latest-release/${betaManifest.package.name}`);
assert(betaManifest.package.size === betaPackage.length &&
    betaManifest.package.sha256 === GLib.compute_checksum_for_data(GLib.ChecksumType.SHA256, betaPackage),
'published beta package must match its size and checksum');
const releaseWithAsset = {
    tag_name: 'v0.4',
    html_url: 'https://github.com/19nkn80/Tux-Wetter-Gnome/releases/tag/v0.4',
    assets: [{
        name: 'tuxwetter@tuxwetter.ch-v0.4.shell-extension.zip',
        state: 'uploaded',
        browser_download_url: 'https://github.com/19nkn80/Tux-Wetter-Gnome/releases/download/v0.4/tuxwetter%40tuxwetter.ch-v0.4.shell-extension.zip',
        size: 1024,
        digest: `sha256:${'a'.repeat(64)}`,
    }],
};
assert(updateAsset(releaseWithAsset, '0.1')?.checksum === 'a'.repeat(64),
    'a newer release must include a verifiable installable asset');
const nextRelease = {
    ...releaseWithAsset,
    tag_name: 'v0.5',
    html_url: 'https://github.com/19nkn80/Tux-Wetter-Gnome/releases/tag/v0.5',
    assets: [{
        ...releaseWithAsset.assets[0],
        name: 'tuxwetter@tuxwetter.ch-v0.5.shell-extension.zip',
        browser_download_url: 'https://github.com/19nkn80/Tux-Wetter-Gnome/releases/download/v0.5/tuxwetter%40tuxwetter.ch-v0.5.shell-extension.zip',
    }],
};
assert(updateAsset(nextRelease, '0.4')?.version === '0.5',
    'version 0.4 must detect the versioned 0.5 update');
for (const asset of [
    {...releaseWithAsset.assets[0], browser_download_url: 'https://example.com/update.zip'},
    {...releaseWithAsset.assets[0], name: 'tuxwetter@tuxwetter.ch-v0.3.shell-extension.zip'},
    {...releaseWithAsset.assets[0], name: 'tuxwetter@tuxwetter.ch.shell-extension.zip'},
    {...releaseWithAsset.assets[0], browser_download_url: 'https://github.com/19nkn80/Tux-Wetter-Gnome/releases/download/v0.3/tuxwetter%40tuxwetter.ch-v0.4.shell-extension.zip'},
    {...releaseWithAsset.assets[0], digest: null},
    {...releaseWithAsset.assets[0], size: 21 * 1024 * 1024},
]) {
    let rejected = false;
    try {
        updateAsset({...releaseWithAsset, assets: [asset]}, '0.1');
    } catch {
        rejected = true;
    }
    assert(rejected, 'unsafe or unverifiable update assets must be rejected');
}
assert(updateAsset(releaseWithAsset, '0.4') === null,
    'the currently installed release must not trigger an update');
validateInstalledMetadata({uuid: 'tuxwetter@tuxwetter.ch', 'version-name': '0.2'}, '0.2');
for (const metadata of [
    {uuid: 'tuxwetter@tuxwetter.ch', 'version-name': '0.1'},
    {uuid: 'other@example.com', 'version-name': '0.2'},
    {uuid: 'tuxwetter@tuxwetter.ch'},
]) {
    let rejected = false;
    try {
        validateInstalledMetadata(metadata, '0.2');
    } catch {
        rejected = true;
    }
    assert(rejected, 'installation success requires the expected extension and version');
}
assert(compareVersions('v0.2', '0.1') === 1, 'newer versions should compare greater');
assert(compareVersions('0.10', '0.2') === 1, 'version parts should compare numerically');
assert(compareVersions('0.1.0', '0.1') === 0, 'trailing zero parts should compare equal');
assert(newerRelease({
    tag_name: 'v0.2',
    html_url: 'https://github.com/19nkn80/Tux-Wetter-Gnome/releases/tag/v0.2',
}, '0.1')?.version === '0.2', 'newer GitHub releases should be returned');
assert(newerRelease({
    tag_name: 'v0.1',
    html_url: 'https://github.com/19nkn80/Tux-Wetter-Gnome/releases/tag/v0.1',
}, '0.1') === null, 'the current release should not be reported as an update');

let rejectedUnsafeUrl = false;
try {
    newerRelease({
        tag_name: 'v0.2',
        html_url: 'https://example.com/releases/tag/v0.2',
    }, '0.1');
} catch {
    rejectedUnsafeUrl = true;
}
assert(rejectedUnsafeUrl, 'release links outside the project should be rejected');

let rejectedInvalidVersion = false;
try {
    compareVersions('latest', '0.1');
} catch {
    rejectedInvalidVersion = true;
}
assert(rejectedInvalidVersion, 'invalid version strings should be rejected');

print('update tests passed');
