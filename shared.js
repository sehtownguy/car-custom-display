// Copyright (c) 2026 Alpas Made. Personal and noncommercial use only (see LICENSE).
//
// Car Screen: code shared by the screen page (iPad) and the remote page
// (phone or Mac). Small storage helper, ids, the address the two pages meet
// at, and the starter messages.

(function () {
  'use strict';

  var CS = {};

  // Bumped whenever the messages the two pages send each other change
  // shape. A remote and a screen on different versions refuse to link and
  // say "reload both pages" instead of misbehaving.
  CS.PROTOCOL = 4;
  CS.ROOM_PREFIX = 'alpas-carscreen-room-';
  CS.HEARTBEAT_MS = 2000;
  CS.SILENCE_MS = 5000;
  CS.MIN_SECONDS = 1;
  CS.MAX_SECONDS = 600;
  CS.MIN_AUTO_SECONDS = 3;
  CS.MAX_LABEL = 24;
  CS.MAX_TEXT = 80;
  CS.MAX_PICTURE_BYTES = 15 * 1024 * 1024;
  CS.CHUNK_BYTES = 64 * 1024;
  CS.PICTURE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];

  CS.trustedFrame = function () {
    try { return window.top.origin === window.origin; }
    catch (error) { return false; }
  };

  // ---- Storage: one small key to value table in IndexedDB ----------------
  var dbPromise = null;
  function db() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      var open = indexedDB.open('carscreen', 1);
      open.onupgradeneeded = function () { open.result.createObjectStore('kv'); };
      open.onsuccess = function () { resolve(open.result); };
      open.onerror = function () { reject(open.error); };
    });
    return dbPromise;
  }
  CS.get = function (key) {
    return db().then(function (d) {
      return new Promise(function (resolve, reject) {
        var req = d.transaction('kv', 'readonly').objectStore('kv').get(key);
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
    });
  };
  // Resolves only once the write is safely stored, not when it is queued.
  CS.set = function (key, value) {
    return db().then(function (d) {
      return new Promise(function (resolve, reject) {
        var tx = d.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(value, key);
        tx.oncomplete = function () { resolve(value); };
        tx.onerror = tx.onabort = function () { reject(tx.error); };
      });
    });
  };
  CS.del = function (key) {
    return db().then(function (d) {
      return new Promise(function (resolve, reject) {
        var tx = d.transaction('kv', 'readwrite');
        tx.objectStore('kv').delete(key);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = tx.onabort = function () { reject(tx.error); };
      });
    });
  };

  CS.keys = function (prefix) {
    return db().then(function (d) {
      return new Promise(function (resolve, reject) {
        var req = d.transaction('kv', 'readonly').objectStore('kv').getAllKeys();
        req.onsuccess = function () {
          resolve(req.result.filter(function (k) { return typeof k === 'string' && k.indexOf(prefix) === 0; }));
        };
        req.onerror = function () { reject(req.error); };
      });
    });
  };

  // ---- Ids and secrets ---------------------------------------------------
  function hex(bytes) {
    var out = '';
    for (var i = 0; i < bytes.length; i += 1) out += ('0' + bytes[i].toString(16)).slice(-2);
    return out;
  }
  CS.randomHex = function (byteCount) {
    return hex(crypto.getRandomValues(new Uint8Array(byteCount)));
  };
  CS.newId = function () { return CS.randomHex(16); };
  // A picture is named by the fingerprint of its bytes, so the same
  // picture is stored once and a damaged upload is caught.
  CS.fingerprint = function (bytes) {
    return crypto.subtle.digest('SHA-256', bytes).then(function (hash) { return hex(new Uint8Array(hash)); });
  };

  // The site address locates the screen. The pairing handshake authorizes it.
  CS.roomId = function () {
    var directory = new URL('.', document.baseURI);
    var address = directory.pathname === '/' ? directory.origin : directory.href;
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(address))
      .then(function (hash) { return CS.ROOM_PREFIX + hex(new Uint8Array(hash)).slice(0, 32); });
  };

  CS.pairingCode = function () {
    var value = new Uint32Array(1);
    do { crypto.getRandomValues(value); } while (value[0] >= 4294000000);
    return String(value[0] % 1000000).padStart(6, '0');
  };

  // The ordered DTLS fingerprints distinguish this channel from two
  // channels stitched together by a signaling intermediary.
  CS.channelBinding = function (conn, isScreen) {
    var pc = conn.peerConnection;
    function fingerprint(description) {
      var match = description && /^a=fingerprint:sha-256 ((?:[0-9a-f]{2}:){31}[0-9a-f]{2})\r?$/im.exec(description.sdp);
      if (!match) throw new Error('Missing DTLS fingerprint.');
      return match[1].toLowerCase();
    }
    var local = fingerprint(pc.localDescription);
    var remote = fingerprint(pc.remoteDescription);
    return isScreen ? local + '|' + remote : remote + '|' + local;
  };

  CS.pairingCheck = async function (binding) {
    var digest = await CS.fingerprint(new TextEncoder().encode(binding));
    return digest.slice(0, 16).match(/.{4}/g).join(' ');
  };

  CS.validToken = function (value, length) {
    return typeof value === 'string' && value.length === length && /^[0-9a-f]+$/.test(value);
  };

  async function proofKey(secret) {
    var bytes = Uint8Array.from(secret.match(/../g), function (byte) { return parseInt(byte, 16); });
    return crypto.subtle.importKey('raw', bytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  }

  function transcript(role, room, id, binding, challenge, nonce) {
    return new TextEncoder().encode(JSON.stringify([CS.PROTOCOL, role, room, id, binding, challenge, nonce]));
  }

  CS.signLink = async function (secret, ...context) {
    return hex(new Uint8Array(await crypto.subtle.sign('HMAC', await proofKey(secret), transcript(...context))));
  };

  CS.verifyLink = async function (secret, proof, ...context) {
    if (!CS.validToken(proof, 64)) return false;
    var bytes = Uint8Array.from(proof.match(/../g), function (byte) { return parseInt(byte, 16); });
    return crypto.subtle.verify('HMAC', await proofKey(secret), bytes, transcript(...context));
  };

  CS.peerOptions = function (turn) {
    var options = { debug: 0 };
    if (turn) {
      options.config = { iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: turn.url, username: turn.username, credential: turn.credential },
      ] };
    }
    return options;
  };

  CS.setupRelay = function (saved) {
    var form = document.getElementById('relay-form');
    var status = document.getElementById('relay-status');
    if (saved) {
      form.elements.url.value = saved.url;
      form.elements.username.value = saved.username;
      form.elements.credential.value = saved.credential;
    }
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      var url = form.elements.url.value.trim();
      if (url && !/^turns?:[^\s/?#]+(?:\?transport=(?:udp|tcp))?$/i.test(url)) {
        status.textContent = 'Enter a TURN or TURNS URL.';
        return;
      }
      try {
        if (url) await CS.set('network.turn', { url: url, username: form.elements.username.value, credential: form.elements.credential.value });
        else await CS.del('network.turn');
        location.reload();
      } catch (error) { status.textContent = 'Could not save relay settings.'; }
    });
  };

  CS.defaultPower = function () {
    return { brightness: 100, night: false, nightStart: '20:00', nightEnd: '07:00',
      nightBrightness: 25, idleDimAfter: 0, idleBrightness: 15,
      inactivity: 0, blankOnLoss: false, tripMinutes: 0 };
  };

  CS.validPower = function (power) {
    function whole(value, max) { return Number.isInteger(value) && value >= 0 && value <= max; }
    function time(value) { return typeof value === 'string' && /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(value); }
    return power && whole(power.brightness, 100) && whole(power.nightBrightness, 100)
      && whole(power.idleDimAfter, 1440) && whole(power.idleBrightness, 100)
      && whole(power.inactivity, 1440) && whole(power.tripMinutes, 1440)
      && typeof power.night === 'boolean' && typeof power.blankOnLoss === 'boolean'
      && time(power.nightStart) && time(power.nightEnd);
  };

  CS.stageBrightness = function (power, now, idleMs) {
    var time = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    var night = power.nightStart < power.nightEnd
      ? time >= power.nightStart && time < power.nightEnd
      : time >= power.nightStart || time < power.nightEnd;
    var brightness = power.night && night ? Math.min(power.brightness, power.nightBrightness) : power.brightness;
    if (power.idleDimAfter > 0 && idleMs >= power.idleDimAfter * 60000) {
      brightness = Math.min(brightness, power.idleBrightness);
    }
    return brightness;
  };

  CS.validSeconds = function (n, min) {
    return Number.isInteger(n) && n >= (min || CS.MIN_SECONDS) && n <= CS.MAX_SECONDS;
  };

  // ---- Starter messages --------------------------------------------------
  // Loaded once on a brand new screen. Each message has a stable id; the
  // order list decides which key it sits on.
  CS.starterLibrary = function () {
    var items = [
      { label: 'Thanks', text: 'thanks!!!', src: 'media/thanks.jpg' },
      { label: 'Sorry', text: 'sorry :3', src: 'media/sorry.jpg' },
      { label: 'Let me in', text: 'plz let me in :3', src: 'media/let-me-in.png' },
      { label: 'Hello', text: '', src: 'media/staring-cat.png' },
      { label: 'LET ME IN!!!', text: 'LET ME IN!!!', src: 'media/yelling-cat.png' },
      { label: 'Hmm', text: '', src: 'media/confused-cat.gif' },
      { label: 'Chill', text: 'chill', src: 'media/bruh-chill.png' },
      { label: 'Lights', text: 'check your lights please', src: 'media/check-lights.png' },
      { id: 'starter-watch-it', label: 'Watch it', text: 'Watch it', src: 'media/watch-it.png' },
      { id: 'starter-scuba-cat', label: 'Scuba Cat', text: '', src: 'media/scuba-cat.gif' },
      { id: 'starter-sorry-2', label: 'Sorry 2', text: 'Sorry', src: 'media/sorry-2.png' },
      { id: 'starter-vibing', label: 'Vibing', text: '', src: 'media/vibing.gif' },
      { id: 'starter-christmas-cat', label: 'Christmas Cat', text: '', src: 'media/christmas-cat.gif' },
      { id: 'starter-merry-xmas', label: 'Merry Xmas', text: '', src: 'media/merry-xmas.gif' },
    ];
    var library = { version: 1, starterRevision: 2, order: [], items: {} };
    items.forEach(function (item, i) {
      var id = item.id || 'starter-' + (i + 1);
      library.order.push(id);
      library.items[id] = { id: id, label: item.label, text: item.text, picture: { kind: 'url', src: item.src } };
    });
    return library;
  };

  // Update only the original bundled artwork. Preserve user uploads,
  // captions, custom key pictures, ordering, and removed starter messages.
  CS.upgradeStarterPictures = function (library) {
    if (!library) return CS.starterLibrary();
    if (library.starterRevision >= 2) return library;

    var defaults = CS.starterLibrary();
    var items = Object.assign({}, library.items);
    var order = library.order.slice();
    function hasLabel(label) {
      return order.some(function (id) {
        return items[id] && items[id].label.toLowerCase().trim() === label;
      });
    }
    var changed = false;
    for (var number = 1; !(library.starterRevision >= 1) && number <= 8; number += 1) {
      var id = 'starter-' + number;
      var old = items[id];
      if (!old || !old.picture || old.picture.kind !== 'url'
          || old.picture.src !== 'media/placeholder-' + number + '.png') continue;
      items[id] = Object.assign({}, old, { picture: defaults.items[id].picture });
      if (number === 5 && old.label === 'Smile' && !old.text) {
        items[id].label = defaults.items[id].label;
        items[id].text = defaults.items[id].text;
      }
      changed = true;
    }
    var christmasId = 'starter-christmas-cat';
    var firstNewItem = changed ? 8 : defaults.order.indexOf(christmasId);
    defaults.order.slice(firstNewItem).forEach(function (id) {
      var item = defaults.items[id];
      if (items[id] || hasLabel(item.label.toLowerCase())) return;
      items[id] = item;
      order.push(id);
      changed = true;
    });
    return Object.assign({}, library, {
      version: library.version + (changed ? 1 : 0), starterRevision: 2, order: order, items: items,
    });
  };

  CS.defaultSettings = function () {
    return { seconds: 30, autoState: 'off', autoSeconds: 10 };
  };

  // Which road a link took. "direct" is device to device on the same
  // network, "internet" is out and back, "relay" is through a helper server.
  CS.route = function (peerConnection) {
    if (!peerConnection || !peerConnection.getStats) return Promise.resolve('unknown');
    return peerConnection.getStats().then(function (stats) {
      var pair = null;
      var byId = {};
      var selectedId;
      stats.forEach(function (s) {
        byId[s.id] = s;
        if (s.type === 'transport' && s.selectedCandidatePairId) selectedId = s.selectedCandidatePairId;
        if (s.type === 'candidate-pair' && s.state === 'succeeded' && (s.nominated || s.selected)) pair = s;
      });
      pair = byId[selectedId] || pair;
      if (!pair) return 'unknown';
      var a = (byId[pair.localCandidateId] || {}).candidateType;
      var b = (byId[pair.remoteCandidateId] || {}).candidateType;
      if (a === 'relay' || b === 'relay') return 'relay';
      if (a === 'host' && b === 'host') return 'direct';
      return 'internet';
    }).catch(function () { return 'unknown'; });
  };

  window.CS = CS;
})();
