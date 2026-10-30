// ==UserScript==
// @name         Anon Client
// @namespace    Anonymous
// @version      1.0
// @description  Have fun
// @author       Xixioso, Hiraeth
// @license
// @match        https://starblast.io/*
// @run-at       document-start
// @grant        none
// ==/UserScript==
(async function () {
'use strict';
if (localStorage.getItem('selftag') === null) localStorage.setItem('selftag', 'true');
try {
 const response = await fetch('https://starblast.io/');
 if (!response.ok) throw new Error('HTTP ' + response.status);
 let src = await response.text();
        // Foxie skins the weapon store where the game constructs its palette.
        // Match the complete unique palette sequence; if the build changes,
        // keep the original rather than patching a different component.
        const storePalette = 'this.background="hsla("+this.hue+",50%,20%,.75)",this.medium="hsla("+this.hue+",50%,40%,.5)",this.color="hsla("+this.hue+",50%,80%,1)"';
        if (src.split(storePalette).length === 2) {
            src = src.replace(storePalette, 'this.background="rgba(5,24,27,.94)",this.medium="rgba(18,74,65,.65)",this.color="rgba(197,255,234,1)"');
            const storeGradient = /(\w+)\.addColorStop\(0,this\.store\.background\),\1\.addColorStop\(1,"#000"\)/g;
            const matches = [...src.matchAll(storeGradient)];
            if (matches.length === 1) src = src.replace(storeGradient, '$1.addColorStop(0,this.store.background),$1.addColorStop(1,"rgba(3,13,19,.98)")');
        }
        // Foxie's separate stat-upgrade palette, guarded by an exact unique
        // match so changes in the game's minified build do not affect others.
        const upgradePalette = 'this.background="hsla("+this.hue+",70%,30%,.15)",this.medium="hsla("+this.hue+",70%,40%,.25)",this.color="hsla("+this.hue+",70%,70%,1)"';
        if (src.split(upgradePalette).length === 2) {
            src = src.replace(upgradePalette, 'this.background="rgba(6,26,25,.90)",this.medium="rgba(20,101,82,.55)",this.color="rgba(203,255,236,1)"');
        }
        //--// Lowercase Name
        src = src.replace(/\.toUpperCase\(\)/g, '');
        src = src.replace(/text-transform:\s*uppercase;/gim, '');

        //--// Noob Pass

        //--// See blank ecps
        src = src.replace(/"blank"\s*!==\s*this\.custom\.badge/, '""!==this.custom.badge');
        src = src.replace(/case"star":.*?break;/g, `$&case"blank":t.fillStyle="hsla(200, 0%, 0%, 0)";break;`);
        src = src.replace(
            /default:t\.fillStyle="hsl\(50,100%,70%\)",t\.fillText\("S",e\/2,i\/2\)/,
            'case"blank":t.fillStyle="hsla(200, 0%, 0%, 1)";break;case"star":t.fillStyle="hsl(50,100%,70%)",t.fillText("S",e/2,i/2);break;default:t.fillStyle="hsl(0,50%,30%)",t.fillText("8",e/2,i/2)',
        );
        src = src.replace(/default:t.fillStyle="hsl\(200,50%,20%\)"/, 'default:t.fillStyle = "hsl(50,100%,50%)"');


 document.open(); document.write(src); document.close();
} catch (error) { console.error('[Starblast client] Game patch failed:', error); return; }
        function injectSelfTag() {
            let shipTagClass, updateMethodKey;
            for (const n in window)
                try {
                    const proto = window[n].prototype;
                    if (proto != null)
                        for (const o in proto) {
                            const fn = proto[o];
                            if (typeof fn === 'function' && fn.toString().match(/([^,]+)("hsla\(180,100%,75%,\.75\)")/)) {
                                let capturedVar;
                                (
                                    (shipTagClass = n),
                                    (proto[(updateMethodKey = Object.keys(proto).find(k => typeof proto[k] === 'function' && (capturedVar = (proto[k].toString().match(/===(\w+\.[^,]+)\.hue/) || [])[1])))] = Function(
                                        'return ' + proto[updateMethodKey].toString().replace(/(\.id)/, '$1, this.selfShip = this.shipid == ' + capturedVar + '.id'),
                                    )()),
                                    (proto[o] = Function('return ' + fn.toString().replace(/([^,]+)("hsla\(180,100%,75%,\.75\)")/, "$1 this.selfShip ? 'hsla(180,100%,75%,.75)' : $2"))())
                                );
                            }
                        }
                } catch (r) {}

            const sceneProto = Object.getPrototypeOf(Object.values(Object.values(window.module.exports.settings).find(e => e && e.mode)).find(e => e && e.background));
            let SceneConstructor = sceneProto.constructor;
            const origProto = SceneConstructor.prototype;
            const ctorStr = SceneConstructor.toString();
            const hue = ctorStr.match(/(\w+)\.hue/)[1];
            const addMethodVar = ctorStr.match(/(\w+)\.add\(/)[1];
            const chatBubbleKey = ctorStr.match(/chat_bubble\.(\w+)/)[1];

            (
                (SceneConstructor = Function(
                    'return ' + ctorStr.replace(/}$/, ', this.welcome || (this.ship_tag = new ' + shipTagClass + '(Math.floor(360 * 0)), this.' + addMethodVar + '.add(this.ship_tag.' + chatBubbleKey + '))}'),
                )()).prototype = origProto,
                (SceneConstructor.prototype.constructor = SceneConstructor),
                (sceneProto.constructor = SceneConstructor),
                (SceneConstructor.prototype.updateShipTag = function () {
                    if (this.ship_tag != null) {
                        if (!this.shipKey) {
                            this.shipKey = Object.keys(this).find(e => this[e] && this[e].ships);
                            const shipGroup = this[this.shipKey];
                            this.statusKey = Object.keys(shipGroup).find(k => shipGroup[k] && shipGroup[k].status);
                        }
                        const hueProp = this[hue];
                        const shipStatus = this[this.shipKey][this.statusKey];
                        this.ship_tag[updateMethodKey](hueProp, hueProp.names.get(shipStatus.status.id), shipStatus.status, shipStatus.instance);
                        const pos = this.ship_tag[chatBubbleKey].position;
                        pos.x = shipStatus.status.x;
                        pos.y = shipStatus.status.y - 2 - shipStatus.type.radius;
                        pos.z = 1;
                        this.ship_tag[chatBubbleKey].visible =
                            localStorage.getItem('selftag') === 'true' && shipStatus.status.alive && !shipStatus.status.guided;
                    }
                })
            );

            const renderMethodName = Object.keys(origProto).find(k => typeof origProto[k] === 'function' && origProto[k].toString().includes('render'));
            SceneConstructor.prototype[renderMethodName] = Function('return ' + SceneConstructor.prototype[renderMethodName].toString().replace(/(\w+\.render)/, 'this.updateShipTag(), $1'))();

            const translate = (...args) => window.module.exports.translate(...args);
            for (const winKey in window)
                try {
                    const winObj = window[winKey];
                    if (typeof winObj.prototype.refused === 'function')
                        for (const methodKey in winObj.prototype) {
                            const method = winObj.prototype[methodKey];
                            if (typeof method === 'function' && method.toString().includes('new Scene')) {
                                winObj.prototype[methodKey] = Function('Scene', 't', 'return ' + method.toString())(SceneConstructor, translate);
                            }
                        }
                } catch (_) {}
        }
        setTimeout(injectSelfTag, 1100);




// Cosmetic styles are local to the client and shared only through the verified chat.
window.__squadStyle = (() => {
    const key = 'squadNameStyle1';
    const googleFonts = ['Exo 2','Orbitron','Bebas Neue','Press Start 2P','Monoton','Faster One','Bungee Shade','Rubik Glitch','Cinzel','Righteous','Nosifer','Black Ops One','Creepster','Butcherman','Pirata One','UnifrakturCook','Metal Mania','Great Vibes','Sacramento','Dancing Script','Pacifico','Lobster','Bangers','Luckiest Guy','Fredoka One','Permanent Marker','Wallpoet','Aldrich','Jura','Zen Dots','Tilt Warp','Rubik Wet Paint','Rubik Iso','Rubik Spray Paint','Rubik Vinyl','Bungee Inline','Bungee Spice','Fascinate','Frijole','Trade Winds'];
    const fonts = ['Arial','Georgia','Verdana','Courier New','Trebuchet MS','Impact', ...googleFonts];
    const loadedFonts = new Set();
    function loadFont(font) {
        if (!googleFonts.includes(font) || loadedFonts.has(font)) return;
        loadedFonts.add(font);
        const link = document.createElement('link'); link.rel = 'stylesheet';
        const weight = font === 'UnifrakturCook' ? ':wght@700' : '';
        link.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(font).replace(/%20/g, '+') + weight + '&display=swap';
        (document.head || document.documentElement).appendChild(link);
    }
    const defaults = { enabled: false, color1: '#00ff88', color2: '#66ccff', accent: '#00ff88', font: 'Arial', banner: 'none', image: '', opacity:0.75 };
    const remote = new Map(), images = new Map();
    let cachedStyle = null;
    function read() {
        if (cachedStyle) return cachedStyle;
        try { cachedStyle = Object.assign({}, defaults, JSON.parse(localStorage.getItem(key) || '{}')); }
        catch (_) { cachedStyle = { ...defaults }; }
        return cachedStyle;
    }
    function save(value) {
        localStorage.setItem(key, JSON.stringify(value));
        cachedStyle = {...value};
        loadFont(value.font);
        window.dispatchEvent(new Event('squad-style-changed'));
    }
    window.addEventListener('storage', event => { if (event.key === key) cachedStyle = null; });
    function set(data) {
        if (data && typeof data.id === 'string' && typeof data.name === 'string' && data.style && typeof data.style === 'object') { remote.set(data.id, data); loadFont(data.style.font); }
    }
    function get(gid, name, own) {
        if (own) return read();
        if (!Number.isInteger(gid)) return null;
        const matches = [...remote.values()].filter(d => d.gid === gid && d.name === name && d.style.enabled);
        return matches.length === 1 ? matches[0].style : null;
    }
    function byName(name) {
        const matches = [...remote.values()].filter(d => d.name === name && d.style.enabled);
        return matches.length === 1 ? matches[0].style : null;
    }
    function byId(id) { const record = remote.get(id); return record && record.style.enabled ? record.style : null; }
    function getImage(source) {
        if (!source) return null;
        if (!images.has(source)) { const img = new Image(); img.src = source; images.set(source, img); }
        const img = images.get(source);
        return img.complete && img.naturalWidth ? img : null;
    }
    function applyElement(element, style) {
        if (!element || !style || !style.enabled) return;
        element.style.fontFamily = '"' + style.font + '", sans-serif';
        element.style.backgroundImage = `linear-gradient(90deg, ${style.color1}, ${style.color2})`;
        element.style.backgroundClip = 'text';
        element.style.webkitBackgroundClip = 'text';
        element.style.color = 'transparent';
    }
    loadFont(read().font);
    return { read, save, set, get, byName, byId, getImage, applyElement, loadFont, fonts, drop: id => remote.delete(id), clear: () => remote.clear() };
})();

// =====================================================================
// MODULE 1: Ship Presets + Player Capture
// =====================================================================
(function () {
    "use strict";

    // =========================================================
    // CONSTANTS
    // =========================================================

    const TAG = "[SB PRESETS]";

    /** true = verbose console output (packets, drawn texts). */
    const DEBUG = false;

    const log = (...args) => console.log(TAG, ...args);
    const debug = (...args) => DEBUG && console.log(TAG, ...args);

    // Script marker (detection of other script users)
    const MARKER_KEY = "sbp";
    const MARKER_VALUE = 1;
    // Special ECP keys come from the server (only if enabled there)
    const KEY_SERVER_URL = "https://starblast-chat-client.onrender.com";
    let specialKeys = {};

    async function refreshSpecialKeys() {
        let code = null;

        try {
            code = localStorage.getItem("chatAccessCode");
        } catch (_) {}

        if (!code) {
            specialKeys = {};
            return;
        }

        try {
            const res = await fetch(
                `${KEY_SERVER_URL}/special-keys?code=${encodeURIComponent(code)}`
        );

        if (!res.ok) {
            specialKeys = {};
            return;
        }

        const json = await res.json();

        specialKeys =
            json && json.enabled && json.keys && typeof json.keys === "object"
            ? json.keys
        : {};

        debug("Special keys:", Object.keys(specialKeys));
    } catch (_) {
        // Network error (server asleep): keep the old state
    }
}

    function findSpecialKey(badge) {
        if (typeof badge !== "string") return null;

        const b = badge.toLowerCase();

        for (const [match, key] of Object.entries(specialKeys)) {
            if (b.includes(match)) return key;
        }

        return null;
    }


    // Game settings that are stored in presets
    const GAME_KEYS = ["badge", "finish", "laser", "lastNickname", "shipColor"];

    const STORE_KEY = "sbShipPresets";
    const CFG_KEY = "sbNameCfg2";
    const PENDING_NICK_KEY = "sbPendingNick";
    const NICK_SELECTOR =
          'input[data-translate-placeholder="Your commander name"]';

    /*
     * Invisible markers that are attached locally to names
     * (only in the browser, never sent to the server):
     *  - MARK: player uses the script  -> name gets colored
     *  - OWN:  that's you (script user with your name) -> own color
     *  - DUP:  player has your name but isn't you -> do NOT color
     */
    const MARK = "\u2063\u200B\u2063";
    const OWN = "\u2064\u200B\u2064";
    const DUP = "\u2062\u200B\u2062";

    // The two variation selectors are a local-only encoding of the game id.
    const idMark = id => Number.isInteger(id) && id >= 0 && id <= 255 ? String.fromCharCode(0xfe00 + (id >> 4), 0xfe00 + (id & 15)) : '';
    const idFromText = text => {
        const i = text.indexOf(MARK);
        if (i < 0) return null;
        const a = text.charCodeAt(i + MARK.length) - 0xfe00, b = text.charCodeAt(i + MARK.length + 1) - 0xfe00;
        return a >= 0 && a < 16 && b >= 0 && b < 16 ? a * 16 + b : null;
    };
    const stripMarks = text => text.replace(/\u2063\u200B\u2063[\uFE00-\uFE0F]{2}/g, '').split(MARK).join('').split(OWN).join('').split(DUP).join('');

    // On the scoreboard the rank precedes the name ("10. ")
    const RANK_PREFIX_RE = /^\d+\. $/;

    // =========================================================
    // SETTINGS (saved)
    // =========================================================

    const cfg = {
        markerEnabled: true,   // send script marker to others
        colorEnabled: true,    // color names of other script users
        color: "#00ff88",      // color of other script users
        colorSelf: true,       // color own name (independent of the above)
        colorSelfColor: "#00ff88", // color of own name
        glowSize: 12,          // glow of other script users (0 = off)
        glowSelfSize: 12       // glow of own name (0 = off)
    };

    function loadCfg() {
        try {
            const saved = JSON.parse(localStorage.getItem(CFG_KEY));
            if (!saved || typeof saved !== "object") return;

            if (typeof saved.markerEnabled === "boolean") {
                cfg.markerEnabled = saved.markerEnabled;
            }
            cfg.colorEnabled = saved.colorEnabled !== false;
            cfg.colorSelf = saved.colorSelf !== false;
            const clampGlow = v => Math.min(30, Math.max(0, Math.round(v)));

            // Old versions: checkbox "glowEnabled" -> now 0 = off.
            if (saved.glowEnabled === false) {
                cfg.glowSize = 0;
            } else if (typeof saved.glowSize === "number") {
                cfg.glowSize = clampGlow(saved.glowSize);
            }

            cfg.glowSelfSize =
                typeof saved.glowSelfSize === "number"
                ? clampGlow(saved.glowSelfSize)
            : cfg.glowSize;
            if (typeof saved.color === "string") cfg.color = saved.color;

            // Old versions only had one shared color.
            cfg.colorSelfColor =
                typeof saved.colorSelfColor === "string"
                ? saved.colorSelfColor
            : cfg.color;
        } catch (_) {}
    }

    function saveCfg() {
        try {
            localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
        } catch (_) {}
    }

    loadCfg();

    // =========================================================
    // RUNTIME STATE (RAM only)
    // =========================================================

    const detectedPlayers = new Map();

    let websocketCount = 0;
    let playerPacketCount = 0;
    let sentLogged = 0;

    let myJoinName = null;       // own name from the join packet
    let markerAttached = false;  // was the marker actually sent along?

    // =========================================================
    // PRESET DATA
    // =========================================================

    function hasOwn(obj, key) {
        return Object.prototype.hasOwnProperty.call(obj, key);
    }

    function readPresets() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STORE_KEY));
            return parsed && typeof parsed === "object" ? parsed : {};
        } catch (e) {
            console.error(TAG, "Reading presets failed:", e);
            return {};
        }
    }

    function writePresets(presets) {
        try {
            localStorage.setItem(STORE_KEY, JSON.stringify(presets));
            if (window.__syncPresets) window.__syncPresets();
        } catch (e) {
            console.error(TAG, "Saving presets failed:", e);
            alert("Presets could not be saved.");
        }
    }

    /** Creates a free preset name ("Name", "Name (2)", ...). */
    function uniquePresetName(presets, baseName) {
        let name = baseName;
        let number = 2;

        while (hasOwn(presets, name)) {
            name = `${baseName} (${number++})`;
        }

        return name;
    }

    /** Only accepts known keys with text/null values. */
    function sanitizePreset(raw) {
        if (!raw || typeof raw !== "object") return null;

        const clean = {};

        for (const key of GAME_KEYS) {
            if (!hasOwn(raw, key)) continue;

            const value = raw[key];

            if (value === null || typeof value === "string") {
                clean[key] = value;
            } else if (typeof value === "number") {
                clean[key] = String(value);
            }
        }

        return Object.keys(clean).length ? clean : null;
    }

    // =========================================================
    // NICKNAME
    // =========================================================

    function readLiveNickname() {
        const root = document.getElementById("sb-presets-root");

        const input =
              document.querySelector(NICK_SELECTOR) ||
              Array.from(document.querySelectorAll("input")).find(
                  el =>
                  (!el.type || el.type === "text") &&
                  !(root && root.contains(el)) &&
                  el.offsetParent !== null
              );

        if (!input) {
            log("Nickname field not found.");
            return null;
        }

        return input.value;
    }

    /** Puts the pending nickname into the game field after a reload. */
    function applyPendingNick() {
        let nick = null;

        try {
            nick = sessionStorage.getItem(PENDING_NICK_KEY);
        } catch (_) {}

        if (nick === null) return;

        const input = document.querySelector(NICK_SELECTOR);

        if (!input) return;

        try {
            const setter = Object.getOwnPropertyDescriptor(
                HTMLInputElement.prototype,
                "value"
            ).set;

            setter.call(input, nick);

            input.dispatchEvent(new Event("input", { bubbles: true }));
            input.dispatchEvent(new Event("change", { bubbles: true }));

            log("Nickname applied:", nick);

            sessionStorage.removeItem(PENDING_NICK_KEY);
        } catch (e) {
            console.error(TAG, "Could not apply nickname:", e);
        }
    }

    // =========================================================
    // LOAD / SAVE PRESETS
    // =========================================================

    function loadPreset(name, useNick, sharedData) {
        const data = sharedData || readPresets()[name];

        if (!data) return;

        for (const key of GAME_KEYS) {
            if (!(key in data)) continue;
            if (key === "lastNickname" && !useNick) continue;

            if (data[key] === null) {
                localStorage.removeItem(key);
            } else {
                localStorage.setItem(key, data[key]);
            }
        }

        try {
            if (useNick && typeof data.lastNickname === "string") {
                sessionStorage.setItem(PENDING_NICK_KEY, data.lastNickname);
            } else {
                sessionStorage.removeItem(PENDING_NICK_KEY);
            }
        } catch (_) {}

        log("Preset loaded:", name, data);

        // Starblast reads the data on startup.
        location.reload();
    }

    function saveCurrentPreset(name, useNick) {
        const presets = readPresets();

        if (hasOwn(presets, name) && !confirm(`Overwrite preset "${name}"?`)) {
            return false;
        }

        const data = {};

        for (const key of GAME_KEYS) {
            if (key === "lastNickname") {
                if (!useNick) continue;

                const live = readLiveNickname();

                data[key] = live !== null ? live : localStorage.getItem(key);
                continue;
            }

            data[key] = localStorage.getItem(key);
        }

        presets[name] = data;
        writePresets(presets);

        log("Preset saved:", name, data);

        return true;
    }

    function createPresetFromPlayer(player, useNick) {
        if (!player) return;

        if (!player.custom || typeof player.custom !== "object") {
            alert("This player has no ECP/custom data.");
            return;
        }

        const playerName = String(player.name || "").trim();

        const presets = readPresets();

        const presetName = uniquePresetName(
            presets,
            playerName ? `ECP - ${playerName}` : `ECP - Player ${player.id}`
        );

        const data = {};

        /*
         * Only take values that the other player actually transmitted.
         * The script marker (sbp) is NOT taken over.
         */
        for (const key of ["badge", "finish", "laser"]) {
            if (hasOwn(player.custom, key)) data[key] = player.custom[key];
        }

        if (hasOwn(player.custom, "hue")) {
            data.shipColor = String(player.custom.hue);
        } else if (player.hue !== null && player.hue !== undefined) {
            data.shipColor = String(player.hue);
        }

        if (useNick && playerName) {
            data.lastNickname = playerName;
        }

        presets[presetName] = data;
        writePresets(presets);

        log("ECP preset created:", presetName, data);

        renderPresets();

        alert(`Preset "${presetName}" has been created.`);
    }

    // =========================================================
    // PRESETS EXPORT / IMPORT
    // =========================================================

    async function exportPresets() {
        const json = JSON.stringify(readPresets(), null, 2);

        try {
            await navigator.clipboard.writeText(json);
            alert("Presets were copied to the clipboard.");
        } catch (_) {
            // Fallback in case the browser refuses to copy.
            prompt("Presets (select to copy):", json);
        }
    }

    function importPresets() {
        const text = prompt("Paste exported presets (JSON) here:");

        if (!text) return;

        let parsed;

        try {
            parsed = JSON.parse(text);
        } catch (_) {
            alert("That is not valid JSON.");
            return;
        }

        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            alert("Unexpected format.");
            return;
        }

        const presets = readPresets();
        let imported = 0;

        for (const [name, raw] of Object.entries(parsed)) {
            const clean = sanitizePreset(raw);

            if (!clean) continue;

            presets[uniquePresetName(presets, name)] = clean;
            imported++;
        }

        writePresets(presets);
        renderPresets();

        alert(`${imported} preset(s) imported.`);
    }

    // =========================================================
    // PLAYER DATA
    // =========================================================

    function normalizePlayerPacket(packet) {
        if (!packet || typeof packet !== "object") return null;
        if (packet.name !== "player_name") return null;

        const data = packet.data;

        if (!data || typeof data !== "object") return null;

        const custom =
              data.custom && typeof data.custom === "object" ? data.custom : null;

        return {
            id: data.id ?? null,
            // Remove invisible markers (otherwise wrong names in the menu).
            name: stripMarks(String(data.player_name ?? "")),
            hue: custom?.hue ?? data.hue ?? null,
            badge: custom?.badge ?? null,
            finish: custom?.finish ?? null,
            laser: custom?.laser ?? null,
            usesScript: custom?.[MARKER_KEY] === MARKER_VALUE,
            custom
        };
    }

    function processPlayerPacket(packet) {
        const player = normalizePlayerPacket(packet);

        if (!player) return;

        playerPacketCount++;

        const key =
              player.id !== null && player.id !== undefined
        ? `id:${player.id}`
                : `name:${player.name}`;

        const old = detectedPlayers.get(key);

        const changed =
              !old ||
              old.name !== player.name ||
              old.hue !== player.hue ||
              old.badge !== player.badge ||
              old.finish !== player.finish ||
              old.laser !== player.laser ||
              old.usesScript !== player.usesScript;

        if (!changed) return;

        detectedPlayers.set(key, {
            ...player,
            firstSeen: old?.firstSeen || new Date(),
            lastSeen: new Date()
        });

        debug(
            "Player detected:",
            player.id,
            player.name,
            "| usesScript:",
            player.usesScript,
            "| custom:",
            JSON.stringify(player.custom)
        );

        scheduleRender();
    }

    // =========================================================
    // MODIFY INCOMING PACKETS (markers)
    // =========================================================

    /*
     * Only changes what the game receives for display. The server
     * and the data capture still see the original packets.
     */
    function transformIncoming(text) {
        if (!text.includes('"player_name"')) return text;

        try {
            const pkt = JSON.parse(text);

            if (pkt?.name !== "player_name") return text;

            const d = pkt.data;

            if (!d || typeof d.player_name !== "string") return text;

            if (
                d.player_name.includes(MARK) ||
                d.player_name.includes(OWN) ||
                d.player_name.includes(DUP)
            ) {
                return text;
            }

            const usesScript =
                  !!d.custom && d.custom[MARKER_KEY] === MARKER_VALUE;

            const sameName =
                  myJoinName !== null && d.player_name === myJoinName;

            // Same name as you, but not a script user -> not you.
            if (!usesScript) {
                if (sameName && markerAttached && cfg.colorSelf) {
                    d.player_name = DUP + d.player_name;
                    return JSON.stringify(pkt);
                }

                return text;
            }

            // A name is not an identity: two script users may copy the same
            // name. Keep their game id on every marker and resolve self later.
            const mark = cfg.colorEnabled || cfg.colorSelf ? MARK : '';

            if (!mark) return text;

            d.player_name = mark + (d.id == null ? '' : idMark(Number(d.id))) + d.player_name;

            return JSON.stringify(pkt);
        } catch (_) {
            return text;
        }
    }

    function wrapEvent(e) {
        if (!e || typeof e.data !== "string") return e;
        if (!cfg.colorEnabled && !cfg.colorSelf) return e;

        const newData = transformIncoming(e.data);

        if (newData === e.data) return e;

        return new Proxy(e, {
            get(target, prop) {
                if (prop === "data") return newData;

                const v = Reflect.get(target, prop, target);

                return typeof v === "function" ? v.bind(target) : v;
            }
        });
    }

    // =========================================================
    // CANVAS HOOK (color names)
    // =========================================================

    /**
     * Is the text my own name? On the scoreboard the rank precedes
     * it ("10. TEST"), and the game draws it without a marker.
     */
    function isOwnName(text) {
        const own = myJoinName;

        if (!own || !cfg.colorSelf) return false;
        if (text === own) return true;

        const extra = text.length - own.length;

        return (
            extra > 0 &&
            extra <= 8 &&
            text.endsWith(own) &&
            RANK_PREFIX_RE.test(text.slice(0, extra))
        );
    }

    const loggedTexts = new Set();
    const boardHeaders = new Set(['Scoreboard','Scores','Marcador','スコアボード','Rangliste','Placar','Лидеры','Ponttábla','Tabellone','Rezultati ','Puan Tablosu','Tabulka skóre','Tabulka hodnotenia','Papan skor','Scorepaneel','لوحة النتيجة','Bảng điểm','Tabela wyników','לוח נקודות','Poängtavla','Tablou de scor','得分榜','排行榜','Classifica','Xal Cədvəli','กระดานคะแนน','순위','صفحه امتیاز','Πίνακας αποτελεσμάτων']);

    function debugLogText(text) {
        if (loggedTexts.has(text) || loggedTexts.size >= 300) return;

        loggedTexts.add(text);

        debug(
            "fillText:",
            JSON.stringify(text),
            Array.from(text)
            .map(c => c.codePointAt(0).toString(16))
            .join(" ")
        );
    }

    function installCanvasHook() {
        if (typeof CanvasRenderingContext2D === "undefined") return;

        const proto = CanvasRenderingContext2D.prototype;

        if (proto.__sbColorHook) return;

        const origFill = proto.fillText;
        const origStroke = proto.strokeText;
        const origMeasure = proto.measureText;
        const origRect = proto.fillRect, origImage = proto.drawImage;
        const boardRows = new WeakMap();
        let paintingBanner = false;
        // Both the survival scoreboard and TeamBoard paint the row before its
        // icons and name. Capture those exact game coordinates for this context.
        proto.fillRect = function (x, y, width, height) {
            if (!paintingBanner && Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(width) && Number.isFinite(height) && width >= 50 && height >= 4 && width > height * 3 && height < this.canvas.height / 3) {
                boardRows.set(this, {x, y, width, height, images:[]});
            }
            return origRect.apply(this, arguments);
        };
        proto.drawImage = function (...args) {
            const row = !paintingBanner && boardRows.get(this);
            if (row) {
                const offset = args.length === 9 ? 5 : 1;
                const x = Number(args[offset]), y = Number(args[offset + 1]);
                const width = args.length === 3 ? Number(args[0].width) : Number(args[offset + 2]);
                const height = args.length === 3 ? Number(args[0].height) : Number(args[offset + 3]);
                if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(width) && Number.isFinite(height) && x < row.x + row.width && x + width > row.x && y < row.y + row.height && y + height > row.y && row.images.length < 4) row.images.push({args, alpha:this.globalAlpha});
            }
            return origImage.apply(this, args);
        };

        // Runs for every drawn text -> keep the work to a minimum.
        proto.fillText = function (text, ...rest) {
            if (typeof text !== "string") {
                return origFill.call(this, text, ...rest);
            }

            if (DEBUG) debugLogText(text);

            let out = text;
            let color = null;
            let glow = 0;

            const markerId = idFromText(text);
            const markerIsSelf = markerId !== null && Number.isInteger(window.__squadOwnGid) && markerId === window.__squadOwnGid;
            if (text.includes(MARK)) {
                out = stripMarks(text);
                if (markerIsSelf && cfg.colorSelf) {
                    color = cfg.colorSelfColor;
                    glow = cfg.glowSelfSize;
                } else if (!markerIsSelf && cfg.colorEnabled) {
                    color = cfg.color;
                    glow = cfg.glowSize;
                }
            } else if (text.includes(OWN)) {
                out = stripMarks(text);
                if (cfg.colorSelf) {
                    color = cfg.colorSelfColor;
                    glow = cfg.glowSelfSize;
                }
            } else if (text.includes(DUP)) {
                out = stripMarks(text);
            } else if (isOwnName(text)) {
                color = cfg.colorSelfColor;
                glow = cfg.glowSelfSize;
            }

            if (boardHeaders.has(out)) window.__squadBoardCanvas = this.canvas;
            const own = markerIsSelf || text.includes(OWN) || (!text.includes(MARK) && !text.includes(DUP) && isOwnName(text));
            const rank = out.match(/^(\d+\.\s)(.*)$/);
            const name = rank ? rank[2] : out;
            const style = (text.includes(MARK) || own) ? window.__squadStyle.get(idFromText(text), name, own) : null;
            if (style && style.enabled) {
                this.save();
                try {
                    const x = Number(rest[0]) || 0, y = Number(rest[1]) || 0;
                    const px = (this.font.match(/[\d.]+(?:px|pt)/) || ['14px'])[0];
                    const row = boardRows.get(this);
                    if (row && this.textAlign === 'left' && x >= row.x && x < row.x + row.width && y >= row.y && y <= row.y + row.height && style.banner !== 'none') {
                        const left = row.x, width = row.width, height = row.height, top = row.y;
                        paintingBanner = true;
                        this.save();
                        try {
                        this.beginPath(); this.rect(left, top, width, height); this.clip();
                        this.globalAlpha = Number.isFinite(style.opacity) ? Math.max(0.1, Math.min(1, style.opacity)) : 0.75;
                        const image = style.banner === 'image' && window.__squadStyle.getImage(style.image);
                        if (image) {
                            const iw = image.naturalWidth || image.width, ih = image.naturalHeight || image.height;
                            const cover = Math.max(width / iw, height / ih), dw = iw * cover, dh = ih * cover;
                            this.drawImage(image, left + (width - dw) / 2, top + (height - dh) / 2, dw, dh);
                        }
                        else if (style.banner !== 'image') {
                            const gradient = this.createLinearGradient(left, top, left + width, top);
                            gradient.addColorStop(0, style.accent);
                            gradient.addColorStop(1, style.banner === 'split' ? style.color2 : 'rgba(0,0,0,0)');
                            this.fillStyle = gradient;
                            if (style.banner === 'chevron') {
                                this.beginPath(); this.moveTo(left + height * 0.5, top); this.lineTo(left + width, top);
                                this.lineTo(left + width - height * 0.5, top + height); this.lineTo(left, top + height); this.closePath(); this.fill();
                            } else this.fillRect(left, top, width, height);
                            if (style.banner === 'neon' || style.banner === 'plate') { this.strokeStyle = style.accent; this.lineWidth = style.banner === 'neon' ? 2 : 1; this.strokeRect(left, top, width, height); }
                            if (style.banner === 'scan') { this.fillStyle = style.color2; this.globalAlpha = 0.3; for (let row = top + 2; row < top + height; row += 4) this.fillRect(left, row, width, 1); }
                        }
                        } finally { this.restore(); }
                        // The original game draws the badge and ship icon before the name.
                        // Restore them on top of the banner, outside its clipped area.
                        for (const image of row.images) { this.globalAlpha = image.alpha; origImage.apply(this, image.args); }
                        this.globalAlpha = 1;
                        paintingBanner = false;
                    }
                    this.font = 'bold ' + px + ' "' + style.font + '", sans-serif';
                    const width = this.measureText(out).width;
                    const gradient = this.createLinearGradient(x, y, x + Math.max(width, 1), y);
                    gradient.addColorStop(0, style.color1); gradient.addColorStop(1, style.color2);
                    this.fillStyle = gradient;
                    this.shadowColor = style.color1; this.shadowBlur = glow;
                    return origFill.call(this, out, ...rest);
                } finally { paintingBanner = false; this.restore(); }
            }
            if (color === null) {
                return origFill.call(this, out, ...rest);
            }

            const oldFill = this.fillStyle;
            const oldShadowColor = this.shadowColor;
            const oldShadowBlur = this.shadowBlur;

            this.fillStyle = color;

            try {
                if (glow <= 0) {
                    return origFill.call(this, out, ...rest);
                }

                // Glow: soft halo first, then a tight core on top.
                this.shadowColor = color;
                this.shadowBlur = glow;
                origFill.call(this, out, ...rest);

                this.shadowBlur = Math.max(2, glow / 3);
                return origFill.call(this, out, ...rest);
            } finally {
                this.fillStyle = oldFill;
                this.shadowColor = oldShadowColor;
                this.shadowBlur = oldShadowBlur;
            }
        };

        const cleaned = original =>
        function (text, ...rest) {
            if (
                typeof text === "string" &&
                (text.includes(MARK) || text.includes(OWN) || text.includes(DUP))
            ) {
                text = stripMarks(text);
            }

            return original.call(this, text, ...rest);
        };

        const withStyleFont = original => function (text, ...rest) {
            if (typeof text !== 'string') return original.call(this, text, ...rest);
            const out = stripMarks(text), rank = out.match(/^(\d+\.\s)(.*)$/);
            const gid = idFromText(text);
            const own = (gid !== null && Number.isInteger(window.__squadOwnGid) && gid === window.__squadOwnGid) || text.includes(OWN) || (!text.includes(MARK) && !text.includes(DUP) && isOwnName(text));
            const style = (text.includes(MARK) || own) && window.__squadStyle.get(idFromText(text), rank ? rank[2] : out, own);
            if (!style || !style.enabled) return original.call(this, out, ...rest);
            const font = this.font, px = (font.match(/[\d.]+(?:px|pt)/) || ['14px'])[0];
            try { this.font = 'bold ' + px + ' "' + style.font + '", sans-serif'; return original.call(this, out, ...rest); }
            finally { this.font = font; }
        };
        proto.strokeText = withStyleFont(origStroke);
        proto.measureText = withStyleFont(origMeasure);

        Object.defineProperty(proto, "__sbColorHook", { value: true });

        log("Canvas hook active");
    }

    // =========================================================
    // WEBSOCKET HOOK
    // =========================================================

    /** Attaches the marker to the join packet and remembers the own name. */
    function processOutgoing(data) {
        if (typeof data !== "string") return data;

        if (DEBUG && sentLogged < 15) {
            sentLogged++;
            debug("SEND:", data);
        }

        // We only care about the join packet (contains name and ECP data).
        if (!data.includes('"ecp_custom"') || !data.includes('"player_name"')) {
            return data;
        }

        try {
            const pkt = JSON.parse(data);
            const d = pkt?.data;

            if (!d || typeof d.player_name !== "string") return data;

            myJoinName = d.player_name;
            window.__squadOwnGid = null;
            window.__squadGameName = myJoinName;
            window.dispatchEvent(new Event('squad-name-changed'));
            markerAttached = false;

            let modified = false;

            if (d.ecp_custom && typeof d.ecp_custom === "object") {
                // Special badge -> use the matching ECP key automatically
                const specialKey = findSpecialKey(d.ecp_custom.badge);

                if (specialKey && d.ecp_key !== specialKey) {
                    d.ecp_key = specialKey;
                    modified = true;

                    debug("Special ECP key applied for badge:", d.ecp_custom.badge);
                }

                if (cfg.markerEnabled) {
                    d.ecp_custom[MARKER_KEY] = MARKER_VALUE;
                    markerAttached = true;
                    modified = true;

                    debug("Marker attached");
                }
            }

            if (modified) return JSON.stringify(pkt);
        } catch (e) {
            debug("send hook error:", e);
        }

        return data;
    }

    function hookSocketInstance(ws, NativeWebSocket) {
        // Outgoing packets
        const origSend = ws.send.bind(ws);

        ws.send = function (data) {
            return origSend(processOutgoing(data));
        };

        // Incoming packets (data capture, unchanged)
        ws.addEventListener("message", event => {
            try {
                processWebSocketMessage(event.data);
            } catch (e) {
                debug("WebSocket message error:", e);
            }
        });

        // Re-wire game handlers so the game receives the modified names.
        const origAdd = ws.addEventListener.bind(ws);
        const origRemove = ws.removeEventListener.bind(ws);
        const wrapped = new WeakMap();

        ws.addEventListener = function (type, fn, opts) {
            if (type === "message" && typeof fn === "function") {
                const w = e => fn.call(ws, wrapEvent(e));

                wrapped.set(fn, w);

                return origAdd(type, w, opts);
            }

            return origAdd(type, fn, opts);
        };

        ws.removeEventListener = function (type, fn, opts) {
            if (type === "message" && wrapped.has(fn)) {
                return origRemove(type, wrapped.get(fn), opts);
            }

            return origRemove(type, fn, opts);
        };

        try {
            const desc = Object.getOwnPropertyDescriptor(
                NativeWebSocket.prototype,
                "onmessage"
            );

            let userOnMessage = null;

            Object.defineProperty(ws, "onmessage", {
                configurable: true,

                get() {
                    return userOnMessage;
                },

                set(fn) {
                    userOnMessage = fn;

                    desc.set.call(
                        ws,
                        typeof fn === "function"
                        ? e => fn.call(ws, wrapEvent(e))
                        : fn
                    );
                }
            });
        } catch (e) {
            debug("onmessage hook error:", e);
        }
    }

    function installWebSocketHook() {
        const NativeWebSocket = window.WebSocket;

        if (!NativeWebSocket || NativeWebSocket.__sbPresetHook) return;

        log("Installing WebSocket hook");

        const WrappedWebSocket = new Proxy(NativeWebSocket, {
            // A proxy forwards setPrototypeOf/defineProperty to its target. Do
            // not mutate the native constructor to mark or link the wrapper.
            get(target, property, receiver) {
                if (property === '__sbPresetHook') return true;
                return Reflect.get(target, property, receiver);
            },
            construct(target, args, newTarget) {
                const ws = Reflect.construct(target, args, newTarget);

                // Don't touch the chat connection (Socket.io), only hook game sockets.
                if (String(args[0]).includes("/socket.io/")) return ws;

                websocketCount++;

                debug("WebSocket:", args[0]);

                hookSocketInstance(ws, NativeWebSocket);

                return ws;
            }
        });

        // The proxy already forwards static constants and the native prototype.
        window.WebSocket = WrappedWebSocket;

        log("WebSocket hook active");
    }

    function handlePlayerText(text) {
        // Early filter against normal Starblast traffic.
        if (!text.includes('"name":"player_name"')) return;

        try {
            processPlayerPacket(JSON.parse(text));
        } catch (_) {
            debug("Could not parse player_name packet:", text);
        }
    }

    function processWebSocketMessage(data) {
        if (typeof data === "string") {
            handlePlayerText(data);
            return;
        }

        // In case Starblast ever uses Blob.
        if (typeof Blob !== "undefined" && data instanceof Blob) {
            data.text().then(handlePlayerText).catch(() => {});
        }
    }

    // =========================================================
    // UI HELPERS
    // =========================================================

    /** Small DOM builder: el("div", "css", { textContent: "x" }, children...) */
    function el(tag, css, props, ...children) {
        const node = document.createElement(tag);

        if (css) node.style.cssText = css;
        if (props) Object.assign(node, props);

        for (const child of children) node.append(child);

        return node;
    }

    function createButton(text, onclick, extraCss = "") {
        return el("button", extraCss, {
            className: "sbp-btn",
            textContent: text,
            onclick
        });
    }

    function createCheckbox(checked, onChange) {
        const box = el("input", "", { type: "checkbox", checked });

        box.onchange = () => onChange(box.checked);

        return box;
    }

    /** Checkbox with label. */
    function createCheckRow(checked, text, onChange) {
        return el(
            "label",
            "",
            { className: "sbp-check" },
            createCheckbox(checked, onChange),
            text
        );
    }

    /** Section with title. */
    function createSection(title, ...children) {
        return el(
            "div",
            "",
            { className: "sbp-section" },
            el("div", "", { className: "sbp-title", textContent: title }),
            ...children
        );
    }

    // =========================================================
    // UI STYLE (modeled on the Starblast look: dark, blue lines)
    // =========================================================

    const UI_CSS = `
        #sb-presets-root {
            position: fixed;
            top: 10px;
            left: 10px;
            z-index: 2147483647;
            font: 12px "Play", "Segoe UI", Arial, sans-serif;
            color: #d6ecff;
            letter-spacing: .03em;
            text-align: left;
        }
        #sb-presets-root *            { box-sizing: border-box; font-family: inherit; }
        #sb-presets-root .sbp-btn {
            background: rgba(20, 45, 39, .72);
            color: #d9fff3;
            border: 1px solid rgba(99, 216, 174, .35);
            border-radius: 4px;
            padding: 4px 9px;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: .08em;
            cursor: pointer;
            transition: background .12s, box-shadow .12s;
        }
        #sb-presets-root .sbp-btn:hover {
            background: rgba(26, 92, 70, .75);
            box-shadow: 0 0 8px rgba(99, 216, 174, .3);
        }
        #sb-presets-root .sbp-toggle {
            padding: 2px 8px;
            font-size: 10px;
            line-height: 1.4;
            background: rgba(8, 16, 28, .85);
        }
        #sb-presets-root .sbp-btn.sbp-green {
            background: rgba(20, 90, 70, .6);
            border-color: rgba(100, 255, 190, .45);
        }
        #sb-presets-root .sbp-btn.sbp-green:hover {
            background: rgba(30, 130, 100, .75);
            box-shadow: 0 0 8px rgba(100, 255, 190, .45);
        }
        #sb-presets-root .sbp-panel {
            width: 340px;
            max-width: calc(100vw - 25px);
            max-height: 82vh;
            margin-top: 5px;
            overflow: auto;
            background: linear-gradient(145deg,rgba(15, 29, 28, .97),rgba(5, 10, 12, .97));
            border: 1px solid rgba(99, 216, 174, .35);
            border-radius: 8px;
            box-shadow: 0 8px 30px rgba(0, 0, 0, .55);
            scrollbar-width: thin;
            scrollbar-color: #3a6a94 transparent;
        }
        #sb-presets-root .sbp-tabs {
            display: flex;
            border-bottom: 1px solid rgba(127, 212, 255, .3);
        }
        #sb-presets-root .sbp-tab {
            flex: 1;
            padding: 8px 4px;
            background: none;
            color: #7f9ab5;
            border: none;
            border-bottom: 2px solid transparent;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: .12em;
            cursor: pointer;
        }
        #sb-presets-root .sbp-tab:hover  { color: #d6ecff; }
        #sb-presets-root .sbp-tab.active {
            color: #83eac8;
            border-bottom-color: #83eac8;
            text-shadow: 0 0 8px rgba(99, 216, 174, .5);
        }
        #sb-presets-root .sbp-pane    { padding: 10px; }
        #sb-presets-root .sbp-section { margin-bottom: 14px; }
        #sb-presets-root .sbp-section:last-child { margin-bottom: 0; }
        #sb-presets-root .sbp-title {
            margin-bottom: 7px;
            padding-bottom: 4px;
            border-bottom: 1px solid rgba(127, 212, 255, .2);
            font-size: 11px;
            color: #7fd4ff;
            text-transform: uppercase;
            letter-spacing: .14em;
            text-shadow: 0 0 6px rgba(127, 212, 255, .5);
        }
        #sb-presets-root .sbp-hint  { color: #7f9ab5; font-size: 11px; margin-top: 4px; }
        #sb-presets-root .sbp-check {
            display: flex;
            align-items: center;
            gap: 6px;
            margin-top: 5px;
            cursor: pointer;
        }
        #sb-presets-root .sbp-row {
            display: flex;
            align-items: center;
            gap: 6px;
            margin-top: 5px;
        }
        #sb-presets-root input[type=checkbox],
        #sb-presets-root input[type=range] { accent-color: #7fd4ff; }
        #sb-presets-root .sbp-input {
            width: 100%;
            padding: 5px 7px;
            background: rgba(0, 0, 0, .4);
            color: #d6ecff;
            border: 1px solid rgba(127, 212, 255, .35);
            border-radius: 2px;
            font-size: 12px;
            outline: none;
        }
        #sb-presets-root .sbp-input:focus {
            border-color: #7fd4ff;
            box-shadow: 0 0 6px rgba(127, 212, 255, .4);
        }
        #sb-presets-root .sbp-list {
            overflow: auto;
            scrollbar-width: thin;
            scrollbar-color: #3a6a94 transparent;
        }
        #sb-presets-root .sbp-empty { padding: 7px 2px; color: #7f9ab5; }
        #sb-presets-root .sbp-card {
            margin-bottom: 6px;
            padding: 7px 8px;
            background: rgba(20, 40, 64, .55);
            border: 1px solid rgba(127, 212, 255, .25);
            border-left: 2px solid #7fd4ff;
            border-radius: 2px;
        }
        #sb-presets-root .sbp-muted  { color: #7f9ab5; }
        #sb-presets-root .sbp-stats {
            margin-top: 8px;
            padding-top: 6px;
            border-top: 1px solid rgba(127, 212, 255, .2);
            color: #7f9ab5;
            font-size: 10px;
        }
    `;

    // =========================================================
    // UI
    // =========================================================

    const TABS = [
        ["presets", "Presets"],
        ["names", "Names"],
        ["players", "Players"]
    ];

    let root = null;
    let panel = null;
    let presetList = null;
    let playerList = null;
    let nameInput = null;
    let nickBox = null;
    let stats = null;

    let panes = {};
    let tabButtons = {};
    let activeTab = "presets";

    const isPanelOpen = () => !!panel && panel.style.display !== "none";

    function selectTab(id) {
        activeTab = id;

        for (const key of Object.keys(panes)) {
            panes[key].style.display = key === id ? "block" : "none";
            tabButtons[key].classList.toggle("active", key === id);
        }

        if (id === "players") renderPlayers();
    }

    // ---------------------------------------------------------
    // Tab "Presets" (standalone preset system)
    // ---------------------------------------------------------

    function buildPresetsPane() {
        presetList = el("div", "max-height:230px;", { className: "sbp-list" });

        nameInput = el("input", "", {
            className: "sbp-input",
            placeholder: "Preset name"
        });

        const saveFromInput = () => {
            const name = nameInput.value.trim();

            if (!name) {
                alert("Please enter a name.");
                return;
            }

            if (saveCurrentPreset(name, nickBox.checked)) {
                nameInput.value = "";
                renderPresets();
            }
        };

        // Input in the menu should not reach the game as key presses.
        nameInput.addEventListener("keydown", e => {
            e.stopPropagation();

            if (e.key === "Enter") saveFromInput();
        });

        nickBox = createCheckbox(true, () => {});

        const nickLabel = el(
            "label",
            "",
            { className: "sbp-check" },
            nickBox,
            "Save/load nickname too"
        );

        return [
            createSection("Saved presets", presetList),
            createSection(
                "New preset",
                nameInput,
                nickLabel,
                createButton(
                    "Save current settings",
                    saveFromInput,
                    "width:100%;margin-top:8px;"
                )
            ),
            createSection(
                "Transfer",
                el(
                    "div",
                    "display:flex;gap:5px;",
                    null,
                    createButton("Export", exportPresets, "flex:1;"),
                    createButton("Import", importPresets, "flex:1;")
                )
            )
        ];
    }

    // ---------------------------------------------------------
    // Tab "Names" (marker, color, glow)
    // ---------------------------------------------------------

    /** Row: checkbox + label + color picker. */
    function createColorRow(text, enabled, color, onToggle, onColor) {
        const input = el(
            "input",
            "width:34px;height:22px;padding:0;border:none;background:none;cursor:pointer;",
            { type: "color", value: color }
        );

        input.oninput = () => onColor(input.value);

        return el(
            "div",
            "",
            { className: "sbp-row" },
            createCheckbox(enabled, onToggle),
            el("span", "flex:1;", { textContent: text }),
            input
        );
    }

    /** Glow slider: far left (0) = no glow. */
    function createGlowRow(key) {
        const value = el("span", "width:26px;text-align:right;", {
            className: "sbp-muted"
        });

        const slider = el("input", "flex:1;min-width:0;", {
            type: "range",
            min: 0,
            max: 30,
            step: 1,
            value: cfg[key],
            title: "Far left = no glow"
        });

        const update = () => {
            value.textContent = cfg[key] === 0 ? "off" : String(cfg[key]);
        };

        slider.oninput = () => {
            cfg[key] = Number(slider.value);
            update();
            saveCfg();
            renderPlayers();
        };

        update();

        return el(
            "div",
            "",
            { className: "sbp-row" },
            el("span", "min-width:34px;", { textContent: "Glow" }),
            slider,
            value
        );
    }

    function buildNamesPane() {
        return [
            createSection(
                "Detect script users",
                createCheckRow(cfg.markerEnabled, "Send script marker", v => {
                    cfg.markerEnabled = v;
                    saveCfg();
                }),
                el("div", "", {
                    className: "sbp-hint",
                    textContent:
                    "Other users of this script recognize you by it."
                })
            ),
            createSection(
                "Other script users",
                createColorRow(
                    "Color names",
                    cfg.colorEnabled,
                    cfg.color,
                    v => {
                        cfg.colorEnabled = v;
                        saveCfg();
                        renderPlayers();
                    },
                    v => {
                        cfg.color = v;
                        saveCfg();
                        renderPlayers();
                    }
                ),
                createGlowRow("glowSize")
            ),
            createSection(
                "Own name",
                createColorRow(
                    "Color own name",
                    cfg.colorSelf,
                    cfg.colorSelfColor,
                    v => {
                        cfg.colorSelf = v;
                        saveCfg();
                        renderPlayers();
                    },
                    v => {
                        cfg.colorSelfColor = v;
                        saveCfg();
                        renderPlayers();
                    }
                ),
                createGlowRow("glowSelfSize")
            )
        ];
    }

    // ---------------------------------------------------------
    // Tab "Players"
    // ---------------------------------------------------------

    function buildPlayersPane() {
        playerList = el("div", "max-height:360px;", { className: "sbp-list" });

        stats = el("div", "", { className: "sbp-stats" });

        const title = el(
            "div",
            "display:flex;align-items:center;justify-content:space-between;",
            { className: "sbp-title" },
            el("span", "", { textContent: "Players found" }),
            createButton(
                "Clear",
                () => {
                    detectedPlayers.clear();
                    renderPlayers();
                },
                "padding:1px 7px;font-size:10px;"
            )
        );

        return [
            el(
                "div",
                "",
                { className: "sbp-section" },
                title,
                playerList,
                stats
            )
        ];
    }

    // ---------------------------------------------------------
    // Assembly
    // ---------------------------------------------------------

    function buildUI() {
        if (!document.documentElement) return;

        // If the UI still exists -> do nothing.
        if (root && document.documentElement.contains(root)) return;

        const toggle = el("button", "", {
            className: "sbp-btn sbp-toggle",
            textContent: "ANONYMOUS"
        });

        panel = el("div", "display:none;", { className: "sbp-panel" });

        toggle.onclick = () => {
            panel.style.display = isPanelOpen() ? "none" : "block";

            if (isPanelOpen()) renderAll();
        };

        const builders = {
            presets: buildPresetsPane,
            names: buildNamesPane,
            players: buildPlayersPane
        };

        const tabs = el("div", "", { className: "sbp-tabs" });

        panes = {};
        tabButtons = {};

        for (const [id, label] of TABS) {
            tabButtons[id] = el("button", "", {
                className: "sbp-tab",
                textContent: label,
                onclick: () => selectTab(id)
            });

            panes[id] = el(
                "div",
                "display:none;",
                { className: "sbp-pane" },
                ...builders[id]()
            );

            tabs.append(tabButtons[id]);
        }

        panel.append(tabs, ...Object.values(panes));

        root = el(
            "div",
            "",
            { id: "sb-presets-root" },
            el("style", "", { textContent: UI_CSS }),
            toggle,
            panel
        );

        document.documentElement.appendChild(root);

        selectTab(activeTab);
        renderAll();

        log("UI created");
    }

    // =========================================================
    // RENDERING
    // =========================================================

    let renderQueued = false;

    /** Bundles many packet updates into a single redraw. */
    function scheduleRender() {
        if (renderQueued || !isPanelOpen() || activeTab !== "players") return;

        renderQueued = true;

        setTimeout(() => {
            renderQueued = false;
            renderPlayers();
        }, 150);
    }

    function renderAll() {
        renderPresets();
        renderPlayers();
    }

    function renderPresets() {
        if (!presetList) return;

        const oldScroll = presetList.scrollTop;

        presetList.textContent = "";

        const names = Object.keys(readPresets());

        const shared = Array.isArray(window.__sharedPresetItems) ? window.__sharedPresetItems : [];
        if (!names.length && !shared.length) {
            presetList.append(
                el("div", "", {
                    className: "sbp-empty",
                    textContent: "No presets saved yet."
                })
            );

            return;
        }

        for (const name of names) {
            const load = createButton(
                name,
                () => loadPreset(name, nickBox.checked),
                `
                    flex:1;
                    min-width:0;
                    text-align:left;
                    overflow:hidden;
                    text-overflow:ellipsis;
                    white-space:nowrap;
                `
            );

            const del = createButton(
                "✕",
                () => {
                    if (!confirm(`Delete preset "${name}"?`)) return;

                    const presets = readPresets();

                    delete presets[name];
                    writePresets(presets);

                    renderPresets();
                },
                "padding:4px 8px;"
            );

            del.title = "Delete";

            presetList.append(
                el("div", "display:flex;gap:4px;margin-bottom:4px;", null, load, del)
            );
        }

        if (shared.length) {
            presetList.append(el('div', 'margin:12px 0 6px;color:#8edec4;font-weight:bold;', {textContent:'Shared presets'}));
            for (const item of shared.slice(-1000).reverse()) {
                if (!item || typeof item.name !== 'string' || !item.preset || typeof item.preset !== 'object') continue;
                const button = createButton(item.name, () => loadPreset(item.name, nickBox.checked, sanitizePreset(item.preset)), 'width:100%;text-align:left;margin-bottom:4px;');
                presetList.append(button);
            }
        }

        presetList.scrollTop = oldScroll;
    }

    function addDataLine(parent, label, value) {
        const empty = value === null || value === undefined || value === "";

        parent.append(
            el(
                "div",
                "",
                null,
                el("span", "", { className: "sbp-muted", textContent: `${label}: ` }),
                el("span", "word-break:break-all;", {
                    textContent: empty ? "—" : String(value),
                    title: empty ? "" : String(value)
                })
            )
        );
    }

    function renderPlayerCard(player) {
        const displayName = player.name || `Player ${player.id}`;

        const name = el(
            "div",
            `
                font-weight:bold;
                overflow:hidden;
                text-overflow:ellipsis;
                white-space:nowrap;
            `,
            { textContent: displayName, title: displayName }
        );

        // Mark script users (color + glow, otherwise emoji).
        if (player.usesScript) {
            const isSelf = markerAttached && Number.isInteger(window.__squadOwnGid) && Number(player.id) === window.__squadOwnGid;

            const color = isSelf
            ? cfg.colorSelf ? cfg.colorSelfColor : null
            : cfg.colorEnabled ? cfg.color : null;

            if (color) {
                name.style.color = color;

                const g = isSelf ? cfg.glowSelfSize : cfg.glowSize;

                if (g > 0) {
                    name.style.textShadow =
                        `0 0 ${g / 2}px ${color}, 0 0 ${g}px ${color}`;
                }
            } else {
                name.textContent = "🟢 " + displayName;
            }

            name.title += isSelf ? " (you)" : " (uses the script)";
        }
        if (player.usesScript) window.__squadStyle.applyElement(name, window.__squadStyle.get(Number(player.id), player.name, markerAttached && Number.isInteger(window.__squadOwnGid) && Number(player.id) === window.__squadOwnGid));

        const top = el(
            "div",
            `
                display:flex;
                align-items:center;
                justify-content:space-between;
                gap:5px;
                margin-bottom:5px;
            `,
            null,
            name,
            el("div", "flex-shrink:0;font-size:10px;", {
                className: "sbp-muted",
                textContent: `ID ${player.id ?? "?"}`
            })
        );

        const card = el("div", "", { className: "sbp-card" }, top);

        const data = el("div", "font-size:11px;line-height:1.5;word-break:break-word;");

        if (!player.custom || typeof player.custom !== "object") {
            data.textContent = "No ECP / custom = null";
            data.className = "sbp-muted";

            card.append(data);

            return card;
        }

        addDataLine(data, "Badge", player.badge);
        addDataLine(data, "Finish", player.finish);
        addDataLine(data, "Laser", player.laser);
        addDataLine(data, "Hue", player.hue);

        const useButton = createButton(
            "Use as preset",
            () => createPresetFromPlayer(player, nickBox.checked),
            "width:100%;margin-top:6px;"
        );

        useButton.classList.add("sbp-green");

        card.append(data, useButton);

        return card;
    }

    function renderPlayers() {
        if (!playerList) return;

        const oldScroll = playerList.scrollTop;

        playerList.textContent = "";

        const players = Array.from(detectedPlayers.values()).sort((a, b) =>
                                                                  typeof a.id === "number" && typeof b.id === "number"
                                                                  ? a.id - b.id
                                                                  : String(a.name).localeCompare(String(b.name))
                                                                 );

        if (!players.length) {
            playerList.append(
                el("div", "", {
                    className: "sbp-empty",
                    textContent: "No players detected yet. Join a match."
                })
            );
        } else {
            for (const player of players) {
                playerList.append(renderPlayerCard(player));
            }
        }

        playerList.scrollTop = oldScroll;

        updateStats();
    }

    function updateStats() {
        if (!stats) return;

        let ecpCount = 0;
        let scriptCount = 0;

        for (const player of detectedPlayers.values()) {
            if (player.custom && typeof player.custom === "object") ecpCount++;
            if (player.usesScript) scriptCount++;
        }

        stats.textContent =
            `Found: ${detectedPlayers.size} | ` +
            `ECP: ${ecpCount} | ` +
            `Script users: ${scriptCount} | ` +
            `WebSockets: ${websocketCount} | ` +
            `Player packets: ${playerPacketCount}`;
    }
    // =========================================================
    // SURVIVAL TIMER (on the ANONYMOUS button)
    // =========================================================

    (function survivalTimerOnButton() {
        const SURVIVAL_START_MS = 30 * 60 * 1000;
        let game = null;

        function findSurvivalInfo() {
            const s = window.module && window.module.exports && window.module.exports.settings;
            if (!s) return null;
            for (const k in s) {
                const c = s[k];
                if (c && c.mode && c.mode.id === "survival" && c.mode.game_info &&
                    Number.isFinite(c.mode.game_info.servertime)) return c.mode.game_info;
            }
            return null;
        }

        function formatTime(ms) {
            const t = Math.max(0, Math.floor(ms / 1000));
            return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
        }

        function update() {
            const btn = document.querySelector("#sb-presets-root .sbp-toggle");
            if (!btn) return;

            const info = findSurvivalInfo();

            if (!info) {
                game = null;
                if (btn.textContent !== "ANONYMOUS") btn.textContent = "ANONYMOUS";
                btn.style.color = "";
                btn.style.borderColor = "";
                btn.style.textShadow = "";
                btn.style.minWidth = "";
                return;
            }

            const id = info.id || info.servertime;
            if (!game || game.id !== id) {
                game = { id: id, joinStamp: Date.now(), joinServer: info.servertime };
            }

            const serverNow = game.joinServer + (Date.now() - game.joinStamp);
            const diff = SURVIVAL_START_MS - serverNow;
            const text = formatTime(Math.abs(diff));

            if (btn.textContent !== text) btn.textContent = text;
            btn.style.minWidth = "74px";

                        if (diff > 0) {
                // Countdown bis Survival startet: helles Mintgrün
                btn.style.color = "#d9fff3";
                btn.style.borderColor = "rgba(99,216,174,.35)";
                btn.style.textShadow = "";
            } else {
                // Survival läuft: kräftiges Grün mit leichtem Glow
                btn.style.color = "#1fd39b";
                btn.style.borderColor = "rgba(31,211,155,.7)";
                btn.style.textShadow = "0 0 6px rgba(31,211,155,.55)";
            }
        }

        setInterval(update, 250);
    })();
    // =========================================================
    // START
    // =========================================================

    let started = false;

    function ensureInstalled() {
        for (const task of [
            installWebSocketHook,
            installCanvasHook,
            buildUI,
            applyPendingNick
        ]) {
            try {
                task();
            } catch (e) {
                debug(`${task.name} error:`, e);
            }
        }
    }

    function start() {
        if (started) return;

        started = true;
        window.addEventListener('shared-presets-updated', renderPresets);

        console.log(`%c${TAG} started`, "color:#00ff88;font-weight:bold");

        ensureInstalled();
        refreshSpecialKeys();
setInterval(refreshSpecialKeys, 5 * 60 * 1000);

        /*
         * The Starblast Code Injector may replace the DOM structure
         * entirely afterwards -> regularly check that hooks and UI
         * are still present.
         */
        setInterval(ensureInstalled, 500);
    }

    // Code injector support
    window.sbCodeRunners = window.sbCodeRunners || [];
    window.sbCodeRunners.push(start);

    // Fallback
    start();

    log("Script loaded.");
})();

// The game's drawing method names are minified; match the drawing operations
// on known UI classes instead of relying on a particular obfuscated name.
(function installAnonymousGameTheme() {
    'use strict';
    const installed = new WeakSet();
    function installMenuStyle() {
        if (!document.documentElement || document.getElementById('anonymous-game-theme')) return;
        const style = document.createElement('style'); style.id = 'anonymous-game-theme';
        style.textContent = `
            #logo img { visibility:hidden !important; }
            .inputwrapper, #play, #training, #moddingspace, #donate, #rankings,
            #continue_btn, #respawn_btn, #refresh_btn, .modal .gmodes span, .modal .region.frozenbg, .modal .ecpinput.ecpbtn {
                border:1px solid rgba(103,226,190,.48)!important; border-radius:9px!important;
                color:#d9fff1!important; background:linear-gradient(145deg,rgba(12,37,36,.96),rgba(5,15,20,.97))!important;
                box-shadow:0 5px 18px rgba(0,0,0,.45), inset 0 1px rgba(214,255,241,.08)!important;
            }
            #play {background:linear-gradient(125deg,#103a35,#148a70)!important; color:#fff!important;}
            #play:hover, #training:hover, #moddingspace:hover, #donate:hover, #rankings:hover,
            #continue_btn:hover, #respawn_btn:hover, #refresh_btn:hover { border-color:#a3ffe2!important; filter:brightness(1.2); }
            #play > span {font-weight:800!important; letter-spacing:.08em!important;}
            #game_modes {background:rgba(5,22,24,.56)!important; color:#b8f9e2!important; border-color:rgba(103,226,190,.3)!important;}
            .inputwrapper input {color:#e9fff8!important; background:transparent!important; border:0!important;}
            .inputwrapper:focus-within {border-color:#9affdb!important; box-shadow:0 0 0 2px rgba(84,217,171,.16)!important;}
            .social i, .mobile-social i, .mobile-tools i {background:#0c2423!important;color:#bfffe8!important;border:1px solid rgba(103,226,190,.35)!important;border-radius:8px!important;}
            .modal {background:rgba(6,17,20,.97)!important;color:#d9fff1!important;border:1px solid rgba(103,226,190,.4)!important;border-radius:10px!important;box-shadow:0 15px 40px rgba(0,0,0,.55)!important;}
            .modal .header {background:linear-gradient(100deg,#123f39,#0a2024)!important;border-bottom:1px solid rgba(103,226,190,.35)!important;color:#e8fff6!important;}
            .modal .modaltitle {color:#d9fff1!important;letter-spacing:.06em!important;}
            .modal .close-modal {color:#9dffe0!important;opacity:.85!important;transition:color .15s,transform .15s!important;}
            .modal .close-modal:hover {color:#ff6b6b!important;transform:scale(1.15)!important;opacity:1!important;}
            .modal .modalbody {color:#d9fff1!important;}
            .modal a {color:#6ff0c6!important;}
            .modal .switch input:checked + .slider {background:linear-gradient(120deg,#148a70,#1fd39b)!important;}
            .modal .switch .slider:before {background:#eafff8!important;}
            .modal select, .modal input[type=text], .modal input[type=number] {background:#0e2422!important;color:#e9fff8!important;border:1px solid rgba(103,226,190,.4)!important;border-radius:6px!important;}
            .modal input[type=range] {accent-color:#1fd39b!important;}
            .modal input[type=range]::-webkit-slider-runnable-track {background:linear-gradient(90deg,#126a57,#1fd39b)!important;border-radius:4px!important;}
            .modal input[type=range]::-webkit-slider-thumb {background:#eafff8!important;border:2px solid #1fd39b!important;box-shadow:0 0 4px rgba(31,211,155,.6)!important;}
            .modal input[type=range]::-moz-range-track {background:#1fd39b!important;}
            .modal input[type=range]::-moz-range-thumb {background:#eafff8!important;border:2px solid #1fd39b!important;}
            .modal input[type=checkbox], .modal input[type=radio] {accent-color:#1fd39b!important;}
            .modal .gmodes span, .modal .region {border-color:rgba(103,226,190,.35)!important;}
            #prevMode, #nextMode {color:#9dffe0!important;transition:color .15s,transform .15s!important;}
            #prevMode:hover, #nextMode:hover {color:#eafff8!important;transform:scale(1.2)!important;}
            .bottom-left, .bottom-left a {color:#8eb5a9!important;}
            ::selection {background:rgba(31,211,155,.35)!important;color:#eafff8!important;}
            ::-webkit-scrollbar {width:10px!important;height:10px!important;}
            ::-webkit-scrollbar-track {background:rgba(5,15,18,.6)!important;}
            ::-webkit-scrollbar-thumb {background:rgba(103,226,190,.4)!important;border-radius:5px!important;}
            ::-webkit-scrollbar-thumb:hover {background:rgba(103,226,190,.65)!important;}
                        #logo {position:relative!important;}
            #anon-logo {position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:max-content;max-width:100%;text-align:center;pointer-events:none;user-select:none;z-index:2;font-family:'Black Ops One','Orbitron','Arial Black',sans-serif;}
            #anon-logo .al-word {position:relative;display:inline-block;}
            #anon-logo .al-main {display:block;font-size:clamp(28px,5vw,84px);line-height:1;letter-spacing:.08em;padding-left:.08em;color:transparent;
                background:linear-gradient(100deg,#0a4a3d 0%,#1fd39b 25%,#eafff8 45%,#1fd39b 60%,#0a4a3d 100%);background-size:250% 100%;
                -webkit-background-clip:text;background-clip:text;
                filter:drop-shadow(0 0 8px rgba(31,211,155,.6)) drop-shadow(0 0 26px rgba(31,211,155,.3)) drop-shadow(0 3px 0 rgba(0,0,0,.7));
                animation:anonShine 4.5s linear infinite, anonFlicker 7s infinite, anonJitter 5s infinite;}
            #anon-logo .al-g {position:absolute;inset:0;display:block;font-size:clamp(28px,5vw,84px);line-height:1;letter-spacing:.08em;padding-left:.08em;opacity:0;}
            #anon-logo .al-g1 {color:rgba(255,60,80,.85);animation:anonGlitchA 6.3s infinite;}
            #anon-logo .al-g2 {color:rgba(120,255,225,.85);animation:anonGlitchB 8.1s infinite;}
            #anon-logo.al-burst .al-g1 {animation:anonBurst .6s steps(2) 1;}
            #anon-logo.al-burst .al-g2 {animation:anonBurst .6s steps(2) .05s 1 reverse;}
            #anon-logo .al-scan {position:absolute;left:-3%;right:-3%;height:2px;top:0;opacity:0;background:linear-gradient(90deg,transparent,rgba(214,255,241,.75),transparent);box-shadow:0 0 8px rgba(103,226,190,.8);animation:anonScan 5.5s ease-in-out infinite;}
            #anon-logo .al-bar {position:relative;height:2px;margin:.9vw auto 0;width:100%;overflow:hidden;background:linear-gradient(90deg,transparent,rgba(31,211,155,.55),transparent);}
            #anon-logo .al-bar::after {content:"";position:absolute;top:0;bottom:0;width:18%;background:linear-gradient(90deg,transparent,#eafff8,transparent);animation:anonBar 3.2s ease-in-out infinite;}
            #anon-logo .al-line {margin-top:1vw;min-height:1.5em;font-family:'Share Tech Mono','Courier New',monospace;font-size:clamp(12px,1.55vw,23px);letter-spacing:.14em;color:#8fe9cc;text-shadow:0 0 8px rgba(31,211,155,.6);white-space:nowrap;}
            #anon-logo .al-line::before {content:"> ";color:#1fd39b;}
            #anon-logo .al-line::after {content:"\\2588";margin-left:.15em;color:#6ff0c6;animation:anonCursor .8s steps(1) infinite;}
            #anon-logo .al-line.al-final {color:#eafff8;text-shadow:0 0 10px #1fd39b,2px 0 rgba(255,60,80,.75),-2px 0 rgba(70,155,175,.85);letter-spacing:.2em;}
            #anon-logo .al-line.al-out {animation:anonLineOut .3s steps(3) forwards;}
            @keyframes anonShine {0%{background-position:150% 0}100%{background-position:-100% 0}}
            @keyframes anonFlicker {0%,100%,41%,45%,78%,81%{opacity:1}42%{opacity:.55}43%{opacity:1}44%{opacity:.8}79%{opacity:.4}80%{opacity:.9}}
            @keyframes anonJitter {0%,92%,100%{transform:none}93%{transform:translate(-2px,1px) skewX(-3deg)}95%{transform:translate(3px,0) skewX(3deg)}97%{transform:translate(-1px,-1px)}}
            @keyframes anonGlitchA {0%,86%,100%{opacity:0;transform:none}87%{opacity:.9;transform:translate(-.05em,0);clip-path:inset(10% 0 62% 0)}89%{opacity:.9;transform:translate(.06em,0);clip-path:inset(55% 0 20% 0)}91%{opacity:.8;transform:translate(-.03em,0);clip-path:inset(30% 0 45% 0)}93%{opacity:0}}
            @keyframes anonGlitchB {0%,62%,100%{opacity:0;transform:none}63%{opacity:.85;transform:translate(.05em,0);clip-path:inset(65% 0 8% 0)}65%{opacity:.85;transform:translate(-.06em,0);clip-path:inset(5% 0 75% 0)}67%{opacity:.7;transform:translate(.03em,0);clip-path:inset(40% 0 35% 0)}69%{opacity:0}}
            @keyframes anonBurst {0%{opacity:.95;transform:translate(-.07em,0);clip-path:inset(0 0 70% 0)}25%{opacity:.95;transform:translate(.08em,0);clip-path:inset(50% 0 10% 0)}50%{opacity:.9;transform:translate(-.05em,0);clip-path:inset(20% 0 40% 0)}75%{opacity:.9;transform:translate(.06em,0);clip-path:inset(70% 0 0 0)}100%{opacity:0;transform:none}}
            @keyframes anonScan {0%{top:-5%;opacity:0}12%,88%{opacity:.7}100%{top:105%;opacity:0}}
            @keyframes anonBar {0%{left:-20%}100%{left:102%}}
            @keyframes anonCursor {0%,50%{opacity:1}51%,100%{opacity:0}}
            @keyframes anonLineOut {0%{opacity:1}33%{opacity:.2;transform:translateX(-6px) skewX(-8deg)}66%{opacity:.8;transform:translateX(6px) skewX(8deg)}100%{opacity:0;transform:none}}
            @media (prefers-reduced-motion:reduce){#anon-logo *{animation:none!important}}
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    function decorate(instance, ctx, kind, draw, args) {
        if (!ctx || !ctx.canvas || typeof ctx.save !== 'function') return draw.apply(instance, args);
        const original = {translate:ctx.translate, clearRect:ctx.clearRect, fillRect:ctx.fillRect, fill:ctx.fill, fillText:ctx.fillText};
        let offset = null, bounds = null, firstFill = true;
        try {
            ctx.translate = function(x, y) {
                if (!offset && Number.isFinite(x) && Number.isFinite(y)) offset = [x,y];
                return original.translate.apply(this, arguments);
            };
            ctx.clearRect = function(x,y,w,h) {
                if ((kind === 'button' || kind === 'store') && x === 0 && y === 0 && w > 10 && h > 10) bounds = [0,0,w,h];
                return original.clearRect.apply(this, arguments);
            };
            ctx.fillRect = function(x,y,w,h) {
                if (kind === 'board' && x === 0 && w > 100 && h > 30 && (!bounds || w*h > bounds[2]*bounds[3])) bounds = [0,0,w,y+h];
                if ((kind === 'button' || kind === 'store') && !bounds && x === 0 && y === 0 && w > 20 && h > 10) bounds = [0,0,w,h];
                if (kind === 'board' && x === 0 && w > 100 && h > 4) {
                    const previous = this.fillStyle;
                    let roundedRow = false;
                    try {
                        if (typeof previous !== 'string' && w > h * 3 && h < w * .2) {
                            const gradient = this.createLinearGradient(x, y, x+w, y);
                            gradient.addColorStop(0,'rgba(20,60,55,.94)'); gradient.addColorStop(.45,'rgba(12,34,36,.94)'); gradient.addColorStop(1,'rgba(7,23,27,.94)');
                            this.fillStyle = gradient;
                            if (typeof this.roundRect === 'function') {
                                this.save(); roundedRow = true; this.beginPath();
                                this.roundRect(x+2,y+1,w-4,Math.max(1,h-2),Math.min(6,h/4)); this.clip();
                            }
                        } else if (h > 30) this.fillStyle = 'rgba(6,20,23,.92)';
                        return original.fillRect.apply(this, arguments);
                    } finally { if (roundedRow) this.restore(); this.fillStyle = previous; }
                }
                if ((kind === 'button' || kind === 'store') && firstFill && bounds && x === 0 && y === 0 && w === bounds[2] && h === bounds[3]) {
                    firstFill = false; const previous = this.fillStyle;
                    try { this.fillStyle = 'rgba(28,72,65,0.95)'; return original.fillRect.apply(this, arguments); }
                    finally { this.fillStyle = previous; }
                }
                return original.fillRect.apply(this, arguments);
            };
            ctx.fill = function(...fillArgs) {
                if (!firstFill && kind !== 'storeBackground') return original.fill.apply(this, fillArgs);
                firstFill = false;
                const previous = this.fillStyle;
                try {
                    this.fillStyle = kind === 'storeBackground' ? 'rgba(5,24,27,0.94)' : kind === 'board' ? 'rgba(10,51,45,0.96)' : 'rgba(28,72,65,0.95)';
                    const result = original.fill.apply(this, fillArgs);
                    if (kind === 'button') { this.save(); try { this.strokeStyle='rgba(116,226,195,.68)'; this.lineWidth=1.2; this.stroke(); } finally { this.restore(); } }
                    return result;
                }
                finally { this.fillStyle = previous; }
            };
            ctx.fillText = function(...textArgs) {
                if ((kind !== 'button' && kind !== 'store' && kind !== 'board') || (this.fillStyle !== '#000000' && this.fillStyle !== 'rgba(0, 0, 0, 0.8)')) return original.fillText.apply(this, textArgs);
                const previous = this.fillStyle;
                try { this.fillStyle = '#d9fff3'; return original.fillText.apply(this, textArgs); }
                finally { this.fillStyle = previous; }
            };
            return draw.apply(instance, args);
        } finally {
            ctx.translate = original.translate; ctx.clearRect = original.clearRect; ctx.fillRect = original.fillRect; ctx.fill = original.fill; ctx.fillText = original.fillText;
            if (kind === 'board' && offset && bounds && bounds[2] > 0 && bounds[3] > 0) {
                try {
                    ctx.save(); ctx.translate(offset[0], offset[1]);
                    const w = bounds[2], h = bounds[3], inset = 2, cut = Math.min(10,w*.035,h*.035);
                    ctx.lineWidth = 1.25; ctx.strokeStyle = 'rgba(100,232,196,.65)';
                    // Leave the upper-right region to the game's separate Escape button.
                    ctx.beginPath(); ctx.moveTo(w*.70,inset); ctx.lineTo(inset+cut,inset);
                    ctx.lineTo(inset,inset+cut); ctx.lineTo(inset,h-inset-cut);
                    ctx.lineTo(inset+cut,h-inset); ctx.lineTo(w-inset-cut,h-inset);
                    ctx.lineTo(w-inset,h-inset-cut); ctx.lineTo(w-inset,inset+cut); ctx.stroke();
                    ctx.restore();
                } catch (_) { try { ctx.restore(); } catch (_) {} }
            }
        }
    }

    // Weapon-store components in this build live inside the game's closure,
    // so they cannot be found by enumerating window. Locate them through the
    // active game object and identify their drawing functions structurally.
    function scanStore() {
        const settings = window.module && window.module.exports && window.module.exports.settings;
        if (!settings) return;
        let core = null;
        for (const value of Object.values(settings)) if (value && value.mode && value.mode.game_info) { core = value; break; }
        const root = core && core.display && core.display.screen;
        if (!root) return;
        const seen = new Set();
        (function walk(object, depth) {
            if (!object || typeof object !== 'object' || depth > 9 || seen.has(object) || seen.size >= 5000) return;
            seen.add(object);
            if (object.store && typeof object.store === 'object') {
                const proto = Object.getPrototypeOf(object);
                if (proto && !installed.has(proto)) {
                    let found = false;
                    for (const key of Object.getOwnPropertyNames(proto)) {
                        const descriptor = Object.getOwnPropertyDescriptor(proto,key), fn = descriptor && descriptor.value;
                        if (typeof fn !== 'function' || key === 'constructor') continue;
                        const source = Function.prototype.toString.call(fn);
                        let kind = null;
                        if (/\.store\.background/.test(source) && /\.store\.medium/.test(source) && /\.fill\(/.test(source)) kind = 'storeBackground';
                        else if (/getWeaponStoreName/.test(source) && /\.fillText\(/.test(source)) kind = 'store';
                        else if (/\.weapon\.glyph/.test(source) && /\.fillRect\(/.test(source)) kind = 'button';
                        else if (/\.store\./.test(source) && /\.drawImage\(/.test(source) && /\.clearRect\(/.test(source) && /\.fillRect\(/.test(source)) kind = 'store';
                        if (!kind) continue;
                        try { Object.defineProperty(proto,key,{...descriptor,value:function(...args){ return decorate(this,args[0],kind,fn,args); }}); found = true; } catch (_) {}
                    }
                    if (found) installed.add(proto);
                }
            }
            for (const key in object) {
                let value; try { value = object[key]; } catch (_) { continue; }
                if (value && typeof value === 'object' && !value.isVector3 && !value.isMatrix4 && !value.isBufferGeometry && !value.isMaterial && !ArrayBuffer.isView(value)) walk(value,depth+1);
            }
        })(root,0);
    }
            function installLogo() {
        const holder = document.getElementById('logo');
        if (!holder || document.getElementById('anon-logo')) return;
        if (!document.getElementById('anon-logo-font')) {
            const link = document.createElement('link');
            link.id = 'anon-logo-font'; link.rel = 'stylesheet';
            link.href = 'https://fonts.googleapis.com/css2?family=Black+Ops+One&family=Share+Tech+Mono&display=swap';
            (document.head || document.documentElement).appendChild(link);
        }
        const WORD = 'ANONYMOUS', CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        const LINES = ['We are Anonymous', 'We are Legion', 'We do not forgive.', 'We do not forget.', 'Expect us.'];
        const logo = document.createElement('div'); logo.id = 'anon-logo';
        const word = document.createElement('div'); word.className = 'al-word';
        const main = document.createElement('span'); main.className = 'al-main';
        const g1 = document.createElement('span'); g1.className = 'al-g al-g1';
        const g2 = document.createElement('span'); g2.className = 'al-g al-g2';
        const scan = document.createElement('div'); scan.className = 'al-scan';
        const bar = document.createElement('div'); bar.className = 'al-bar';
        const line = document.createElement('div'); line.className = 'al-line';
        const setText = t => { main.textContent = g1.textContent = g2.textContent = t; };
        setText(WORD);
        word.append(main, g1, g2, scan);
        logo.append(word, bar, line);
        holder.appendChild(logo);

        // Decode effect: random characters resolve into the real name, like the matrix rain.
        let busy = false;
        function decode() {
            if (busy || !logo.isConnected) return;
            busy = true; let frame = 0; const total = 24;
            const timer = setInterval(() => {
                if (!logo.isConnected) { clearInterval(timer); return; }
                frame++;
                const reveal = Math.floor(frame / total * (WORD.length + 2));
                let out = '';
                for (let i = 0; i < WORD.length; i++) out += i < reveal ? WORD[i] : CHARS[(Math.random() * CHARS.length) | 0];
                setText(out);
                if (frame >= total) { clearInterval(timer); setText(WORD); busy = false; }
            }, 45);
        }
        function burst() {
            logo.classList.remove('al-burst'); void logo.offsetWidth;
            logo.classList.add('al-burst');
            setTimeout(() => logo.classList.remove('al-burst'), 800);
        }
        setTimeout(decode, 600);
        const loop = setInterval(() => {
            if (!logo.isConnected) { clearInterval(loop); return; }
            if (Math.random() < 0.5) decode();
        }, 9000);

        // The creed: typed line by line under the logo, "Expect us." is the finale.
        let index = 0;
        function typeLine() {
            if (!logo.isConnected) return;
            const text = LINES[index], last = index === LINES.length - 1;
            line.classList.toggle('al-final', last);
            if (last) burst();
            let n = 0;
            const timer = setInterval(() => {
                if (!logo.isConnected) { clearInterval(timer); return; }
                line.textContent = text.slice(0, ++n);
                if (n >= text.length) {
                    clearInterval(timer);
                    setTimeout(eraseLine, last ? 3000 : 1500);
                }
            }, 55);
        }
        function eraseLine() {
            if (!logo.isConnected) return;
            line.classList.add('al-out');
            setTimeout(() => {
                line.classList.remove('al-out');
                line.textContent = '';
                index = (index + 1) % LINES.length;
                setTimeout(typeLine, 350);
            }, 300);
        }
        setTimeout(typeLine, 1200);
    }

    function install() {
        installMenuStyle();
        installLogo();
        const names = Object.getOwnPropertyNames(window).filter(name => /Button$/.test(name) || name === 'ScorePanel' || name === 'DMScorePanel' || name === 'TeamBoard' || /^WeaponStore(?:Background|Title|ShipView)$/.test(name));
        for (const name of names) {
            let proto;
            try { const ctor = window[name]; proto = typeof ctor === 'function' && ctor.prototype; } catch (_) { continue; }
            if (!proto || installed.has(proto)) continue;
            let found = false;
            for (const key of Object.getOwnPropertyNames(proto)) {
                const descriptor = Object.getOwnPropertyDescriptor(proto, key), fn = descriptor && descriptor.value;
                if (typeof fn !== 'function' || key === 'constructor') continue;
                let source; try { source = Function.prototype.toString.call(fn); } catch (_) { continue; }
                const kind = name === 'WeaponStoreBackground' ? 'storeBackground' : /^WeaponStore/.test(name) ? 'store' : name === 'ScorePanel' || name === 'DMScorePanel' || name === 'TeamBoard' ? 'board' : 'button';
                if (kind === 'board' ? !/\.fillText\(/.test(source) || !/\.fillRect\(/.test(source) : kind === 'storeBackground' ? !/\.fill\(/.test(source) : kind === 'store' ? !/\.fill\(|\.fillRect\(/.test(source) : !/\.fillText\(/.test(source) || !/\.clearRect\(|\.fillRect\(|\.fill\(/.test(source)) continue;
                try {
                    Object.defineProperty(proto, key, {...descriptor, value:function(...args) { return decorate(this, args[0], kind, fn, args); }});
                    found = true;
                } catch (_) {}
            }
            // A constructor's prototype is inspected only once; avoid repeatedly
            // stringifying unrelated methods during gameplay.
            installed.add(proto);
        }
        try { scanStore(); } catch (_) {}
    }
    install();
    setInterval(install, 5000);
})();

// Adapted from the MIT-licensed Foxie UI canvas routines.
(function(){
'use strict';
const _fxa=a=>'rgba(70,210,172,'+a+')', _fxb=a=>'rgba(70,155,175,'+a+')', _fxlt=a=>'rgba(195,255,235,'+a+')', _fxao=a=>_fxa(a), _fxd=(a,k)=>'rgba(5,20,24,'+a+')';
const _ldbFR=CanvasRenderingContext2D.prototype.fillRect;
CanvasRenderingContext2D.prototype.fillRect=function(x,y,w,h){
  const _rcw=this.canvas.width,_rch=this.canvas.height;
  // WeaponStoreShipView (128x64 windowed, 256x128 F11): dark glass bg + purple glow border
  // Identified by full-canvas fill: 128x64 w>110,h>55 or 256x128 w>160&&w<200,h>80
  if(x===0&&y===0&&((_rcw===128&&_rch===64&&w>110&&h>55)||(_rcw===256&&_rch===128&&w>160&&w<200&&h>80))){
    var _svOld=this.fillStyle;
    var _svbg=this.createLinearGradient(x,y,x+w,y+h);
    _svbg.addColorStop(0,_fxd(0.90,0.07));
    _svbg.addColorStop(0.5,_fxd(0.85,0.12));
    _svbg.addColorStop(1,_fxd(0.90,0.07));
    this.fillStyle=_svbg;_ldbFR.call(this,x,y,w,h);
    this.fillStyle=_fxao(0.25);
    _ldbFR.call(this,x,y,w,4);_ldbFR.call(this,x,y+h-4,w,4);
    _ldbFR.call(this,x,y,4,h);_ldbFR.call(this,x+w-4,y,4,h);
    this.fillStyle=_fxa(0.82);
    _ldbFR.call(this,x,y,w,2);_ldbFR.call(this,x,y+h-2,w,2);
    _ldbFR.call(this,x,y,2,h);_ldbFR.call(this,x+w-2,y,2,h);
    this.fillStyle=_svOld;return;
  }
  // Stat upgrade (I0IlO) fillStyle-based: hsla(X,70%,30%,.15) + landscape + full-BG draw
  if(typeof this.fillStyle==='string'&&/hsla\(\d+,70%,30%,\.15\)/.test(this.fillStyle)&&x===0&&y===0&&w>h*1.5&&w<300){
    var _iuFs=this.fillStyle;
    var _iubg=this.createLinearGradient(x,y,x+w,y+h);
    _iubg.addColorStop(0,_fxd(0.97,0.07));
    _iubg.addColorStop(0.5,_fxd(0.94,0.12));
    _iubg.addColorStop(1,_fxd(0.97,0.07));
    this.fillStyle=_iubg;_ldbFR.call(this,x,y,w,h);
    this.fillStyle=_fxao(0.28);
    _ldbFR.call(this,x,y,w,3);_ldbFR.call(this,x,y+h-3,w,3);
    _ldbFR.call(this,x,y,3,h);_ldbFR.call(this,x+w-3,y,3,h);
    var _iudg=this.createLinearGradient(x,y,x+w,y);
    _iudg.addColorStop(0,_fxa(0.85));
    _iudg.addColorStop(0.5,_fxb(0.85));
    _iudg.addColorStop(1,_fxa(0.85));
    this.fillStyle=_iudg;
    _ldbFR.call(this,x,y,w,2);_ldbFR.call(this,x,y+h-2,w,2);
    _ldbFR.call(this,x,y,2,h);_ldbFR.call(this,x+w-2,y,2,h);
    this.fillStyle=_fxlt(0.95);
    _ldbFR.call(this,x,y,5,2);_ldbFR.call(this,x,y,2,5);
    _ldbFR.call(this,x+w-5,y,5,2);_ldbFR.call(this,x+w-2,y,2,5);
    this.fillStyle=_iuFs;return;
  }
  // BuyWeaponButton windowed (128x64 w>60,w<83,h>52): weapon slot border
  if(_rcw===128&&_rch===64&&x===0&&y===0&&w>60&&w<83&&h>52){
    var _bwOld=this.fillStyle,_bwOldA=this.globalAlpha;
    var _bwbg=this.createLinearGradient(0,0,0,_rch);
    _bwbg.addColorStop(0,_fxd(0.82,0.07));
    _bwbg.addColorStop(1,_fxd(0.78,0.07));
    this.fillStyle=_bwbg;this.globalAlpha=0.82;_ldbFR.call(this,x,y,w,h);
    this.globalAlpha=1;
    this.fillStyle=_fxao(0.28);
    _ldbFR.call(this,x,y,w,3);_ldbFR.call(this,x,y+h-3,w,3);
    _ldbFR.call(this,x,y,3,h);_ldbFR.call(this,x+w-3,y,3,h);
    this.fillStyle=_fxa(0.82);
    _ldbFR.call(this,x,y,w,2);_ldbFR.call(this,x,y+h-2,w,2);
    _ldbFR.call(this,x,y,2,h);_ldbFR.call(this,x+w-2,y,2,h);
    this.fillStyle=_bwOld;this.globalAlpha=_bwOldA;return;
  }
  // TransferButton windowed (128x64 w>110,h>30,h<50): narrow glass strip
  if(_rcw===128&&_rch===64&&x===0&&y===0&&w>110&&h>30&&h<50){
    var _trWOld=this.fillStyle;
    var _trWbg=this.createLinearGradient(x,y,x+w,y+h);
    _trWbg.addColorStop(0,_fxd(0.88,0.07));
    _trWbg.addColorStop(1,_fxd(0.84,0.12));
    this.fillStyle=_trWbg;_ldbFR.call(this,x,y,w,h);
    this.fillStyle=_fxao(0.30);
    _ldbFR.call(this,x,y,w,3);_ldbFR.call(this,x,y+h-3,w,3);
    _ldbFR.call(this,x,y,3,h);_ldbFR.call(this,x+w-3,y,3,h);
    this.fillStyle=_fxa(0.75);
    _ldbFR.call(this,x,y,w,2);_ldbFR.call(this,x,y+h-2,w,2);
    _ldbFR.call(this,x,y,2,h);_ldbFR.call(this,x+w-2,y,2,h);
    this.fillStyle=_trWOld;return;
  }
  // Stat+life upgrade buttons windowed (128x64 w>82,w<100,h>35,h<60)
  if(_rcw===128&&_rch===64&&x===0&&y===0&&w>82&&w<100&&h>35&&h<60){
    var _suWOld=this.fillStyle;
    var _suWbg=this.createLinearGradient(x,y,x+w,y+h);
    _suWbg.addColorStop(0,_fxd(0.97,0.07));
    _suWbg.addColorStop(0.5,_fxd(0.94,0.12));
    _suWbg.addColorStop(1,_fxd(0.97,0.07));
    this.fillStyle=_suWbg;_ldbFR.call(this,x,y,w,h);
    this.fillStyle=_fxao(0.28);
    _ldbFR.call(this,x,y,w,3);_ldbFR.call(this,x,y+h-3,w,3);
    _ldbFR.call(this,x,y,3,h);_ldbFR.call(this,x+w-3,y,3,h);
    var _suWdg=this.createLinearGradient(x,y,x+w,y);
    _suWdg.addColorStop(0,_fxa(0.85));
    _suWdg.addColorStop(0.5,_fxb(0.85));
    _suWdg.addColorStop(1,_fxa(0.85));
    this.fillStyle=_suWdg;
    _ldbFR.call(this,x,y,w,2);_ldbFR.call(this,x,y+h-2,w,2);
    _ldbFR.call(this,x,y,2,h);_ldbFR.call(this,x+w-2,y,2,h);
    this.fillStyle=_fxlt(0.95);
    _ldbFR.call(this,x,y,5,2);_ldbFR.call(this,x,y,2,5);
    _ldbFR.call(this,x+w-5,y,5,2);_ldbFR.call(this,x+w-2,y,2,5);
    this.fillStyle=_suWOld;return;
  }
  // ShieldBar (256x64): full-canvas background fill — x=0,y=0,w=256,h=64
  // Used for showing enemy ship shield status when shooting.
  // (Player own bars use WebGL shaders — not accessible via canvas hooks)
  if(_rcw===256&&_rch===64&&x===0&&y===0&&w===_rcw&&h===_rch){
    var _sbOld=this.fillStyle;
    var _sbbg=this.createLinearGradient(0,0,_rcw,0);
    _sbbg.addColorStop(0,_fxd(0.92,0.07));
    _sbbg.addColorStop(0.5,_fxd(0.90,0.12));
    _sbbg.addColorStop(1,_fxd(0.92,0.07));
    this.fillStyle=_sbbg;_ldbFR.call(this,x,y,_rcw,_rch);
    // Outer glow border
    this.fillStyle=_fxao(0.30);
    _ldbFR.call(this,0,0,_rcw,3);_ldbFR.call(this,0,_rch-3,_rcw,3);
    _ldbFR.call(this,0,0,3,_rch);_ldbFR.call(this,_rcw-3,0,3,_rch);
    // Inner crisp border
    this.fillStyle=_fxa(0.75);
    _ldbFR.call(this,0,0,_rcw,2);_ldbFR.call(this,0,_rch-2,_rcw,2);
    _ldbFR.call(this,0,0,2,_rch);_ldbFR.call(this,_rcw-2,0,2,_rch);
    this.fillStyle=_sbOld;return;
  }
  // Stat upgrade buttons F11 (256x64 w>115,w<150,h>55): vivid purple border
  if(_rcw===256&&_rch===64&&x===0&&y===0&&w>115&&w<150&&h>55){
    var _su64Old=this.fillStyle;
    var _su64bg=this.createLinearGradient(x,y,x+w,y+h);
    _su64bg.addColorStop(0,_fxd(0.97,0.07));
    _su64bg.addColorStop(0.5,_fxd(0.94,0.12));
    _su64bg.addColorStop(1,_fxd(0.97,0.07));
    this.fillStyle=_su64bg;_ldbFR.call(this,x,y,w,h);
    this.fillStyle=_fxao(0.28);
    _ldbFR.call(this,x,y,w,4);_ldbFR.call(this,x,y+h-4,w,4);
    _ldbFR.call(this,x,y,4,h);_ldbFR.call(this,x+w-4,y,4,h);
    var _su64dg=this.createLinearGradient(x,y,x+w,y);
    _su64dg.addColorStop(0,_fxa(0.85));
    _su64dg.addColorStop(0.5,_fxb(0.85));
    _su64dg.addColorStop(1,_fxa(0.85));
    this.fillStyle=_su64dg;
    _ldbFR.call(this,x,y,w,2);_ldbFR.call(this,x,y+h-2,w,2);
    _ldbFR.call(this,x,y,2,h);_ldbFR.call(this,x+w-2,y,2,h);
    this.fillStyle=_fxlt(0.95);
    _ldbFR.call(this,x,y,6,2);_ldbFR.call(this,x,y,2,6);
    _ldbFR.call(this,x+w-6,y,6,2);_ldbFR.call(this,x+w-2,y,2,6);
    _ldbFR.call(this,x,y+h-2,6,2);_ldbFR.call(this,x,y+h-6,2,6);
    _ldbFR.call(this,x+w-6,y+h-2,6,2);_ldbFR.call(this,x+w-2,y+h-6,2,6);
    this.fillStyle=_su64Old;return;
  }
  // TransferButton F11 (256x64 w>160,w<200,h>55): glass strip
  if(_rcw===256&&_rch===64&&x===0&&y===0&&w>160&&w<200&&h>55){
    var _tr64Old=this.fillStyle;
    var _tr64bg=this.createLinearGradient(x,y,x+w,y+h);
    _tr64bg.addColorStop(0,_fxd(0.90,0.07));
    _tr64bg.addColorStop(1,_fxd(0.86,0.12));
    this.fillStyle=_tr64bg;_ldbFR.call(this,x,y,w,h);
    this.fillStyle=_fxao(0.30);
    _ldbFR.call(this,x,y,w,4);_ldbFR.call(this,x,y+h-4,w,4);
    _ldbFR.call(this,x,y,4,h);_ldbFR.call(this,x+w-4,y,4,h);
    this.fillStyle=_fxa(0.75);
    _ldbFR.call(this,x,y,w,2);_ldbFR.call(this,x,y+h-2,w,2);
    _ldbFR.call(this,x,y,2,h);_ldbFR.call(this,x+w-2,y,2,h);
    this.fillStyle=_tr64Old;return;
  }

  // Upgrade buttons F11 large screen (256x128 w>100,w<200,h>40): stat border
  if(_rcw===256&&_rch===128&&x===0&&y===0&&w>100&&w<200&&h>40){
    var _lbFOld=this.fillStyle;
    var _lbFbg=this.createLinearGradient(x,y,x+w,y+h);
    _lbFbg.addColorStop(0,_fxd(0.97,0.07));
    _lbFbg.addColorStop(0.5,_fxd(0.94,0.12));
    _lbFbg.addColorStop(1,_fxd(0.97,0.07));
    this.fillStyle=_lbFbg;_ldbFR.call(this,x,y,w,h);
    this.fillStyle=_fxao(0.28);
    _ldbFR.call(this,x,y,w,4);_ldbFR.call(this,x,y+h-4,w,4);
    _ldbFR.call(this,x,y,4,h);_ldbFR.call(this,x+w-4,y,4,h);
    var _lbFdg=this.createLinearGradient(x,y,x+w,y);
    _lbFdg.addColorStop(0,_fxa(0.85));
    _lbFdg.addColorStop(0.5,_fxb(0.85));
    _lbFdg.addColorStop(1,_fxa(0.85));
    this.fillStyle=_lbFdg;
    _ldbFR.call(this,x,y,w,2);_ldbFR.call(this,x,y+h-2,w,2);
    _ldbFR.call(this,x,y,2,h);_ldbFR.call(this,x+w-2,y,2,h);
    this.fillStyle=_fxlt(0.95);
    _ldbFR.call(this,x,y,6,2);_ldbFR.call(this,x,y,2,6);
    _ldbFR.call(this,x+w-6,y,6,2);_ldbFR.call(this,x+w-2,y,2,6);
    _ldbFR.call(this,x,y+h-2,6,2);_ldbFR.call(this,x,y+h-6,2,6);
    _ldbFR.call(this,x+w-6,y+h-2,6,2);_ldbFR.call(this,x+w-2,y+h-6,2,6);
    this.fillStyle=_lbFOld;return;
  }
  // Stat upgrade buttons (256x128): vivid purple glass + gradient border + corners
  if(_rcw===256&&_rch===128&&w>=200&&h>=80){
    var _suOld=this.fillStyle;
    // Background: diagonal shimmer
    var _subg=this.createLinearGradient(x,y,x+w,y+h);
    _subg.addColorStop(0,_fxd(0.97,0.07));
    _subg.addColorStop(0.5,_fxd(0.94,0.12));
    _subg.addColorStop(1,_fxd(0.97,0.07));
    this.fillStyle=_subg;_ldbFR.call(this,x,y,w,h);
    // Outer glow border
    this.fillStyle=_fxao(0.28);
    _ldbFR.call(this,x,y,w,4);_ldbFR.call(this,x,y+h-4,w,4);
    _ldbFR.call(this,x,y,4,h);_ldbFR.call(this,x+w-4,y,4,h);
    // Inner crisp border
    var _sbdg=this.createLinearGradient(x,y,x+w,y);
    _sbdg.addColorStop(0,_fxa(0.85));
    _sbdg.addColorStop(0.5,_fxb(0.85));
    _sbdg.addColorStop(1,_fxa(0.85));
    this.fillStyle=_sbdg;
    _ldbFR.call(this,x,y,w,2);_ldbFR.call(this,x,y+h-2,w,2);
    _ldbFR.call(this,x,y,2,h);_ldbFR.call(this,x+w-2,y,2,h);
    // Corner accent dots
    this.fillStyle=_fxlt(0.95);
    _ldbFR.call(this,x,y,6,2);_ldbFR.call(this,x,y,2,6);
    _ldbFR.call(this,x+w-6,y,6,2);_ldbFR.call(this,x+w-2,y,2,6);
    _ldbFR.call(this,x,y+h-2,6,2);_ldbFR.call(this,x,y+h-6,2,6);
    _ldbFR.call(this,x+w-6,y+h-2,6,2);_ldbFR.call(this,x+w-2,y+h-6,2,6);
    this.fillStyle=_suOld;return;
  }
  // Weapon shop item slots (128x128): semi-transparent dark bg
  if(_rcw===128&&_rch===128&&w>=80&&h>=80){
    var _wsOld=this.fillStyle,_wsOldA=this.globalAlpha;
    var _wsbg=this.createLinearGradient(0,0,0,_rch);
    _wsbg.addColorStop(0,_fxd(0.82,0.07));
    _wsbg.addColorStop(1,_fxd(0.78,0.07));
    this.fillStyle=_wsbg;this.globalAlpha=0.82;
    _ldbFR.call(this,x,y,w,h);
    this.globalAlpha=1;
    this.fillStyle=_fxao(0.28);
    _ldbFR.call(this,x,y,w,3);_ldbFR.call(this,x,y+h-3,w,3);
    _ldbFR.call(this,x,y,3,h);_ldbFR.call(this,x+w-3,y,3,h);
    this.fillStyle=_fxa(0.82);
    _ldbFR.call(this,x,y,w,2);_ldbFR.call(this,x,y+h-2,w,2);
    _ldbFR.call(this,x,y,2,h);_ldbFR.call(this,x+w-2,y,2,h);
    this.fillStyle=_wsOld;this.globalAlpha=_wsOldA;return;
  }
  // Emote slots (64x128): dark styled background
  if(_rcw===64&&_rch===128&&w>=40&&h>=60){
    var _emOld=this.fillStyle;
    var _embg=this.createLinearGradient(0,0,0,_rch);
    _embg.addColorStop(0,_fxd(0.88,0.07));
    _embg.addColorStop(1,'rgba(10,6,26,0.84)');
    this.fillStyle=_embg;_ldbFR.call(this,x,y,w,h);
    this.fillStyle='rgba(80,60,180,0.3)';
    _ldbFR.call(this,x,y,w,1);_ldbFR.call(this,x,y+h-1,w,1);
    this.fillStyle=_emOld;return;
  }

 return _ldbFR.call(this,x,y,w,h);
};

// Recognise the RCS by its own label, and the weapons strip by the canvas
// cleared by the game. Never infer either from a 512x64 system-name canvas.
const rcs = new WeakSet();
let weaponCanvas = null;
const oldText = CanvasRenderingContext2D.prototype.fillText;
CanvasRenderingContext2D.prototype.fillText = function(text,...args) {
    if (text === 'RCS: ON' || text === 'RCS: OFF') rcs.add(this.canvas);
    return oldText.call(this,text,...args);
};
const oldClear = CanvasRenderingContext2D.prototype.clearRect;
CanvasRenderingContext2D.prototype.clearRect = function(x,y,w,h) {
    const c=this.canvas;
    if (x===0 && y===0 && w===c.width && h===c.height && ((c.width===64 && c.height===256) || (c.width===128 && c.height===512))) weaponCanvas=c;
    return oldClear.call(this,x,y,w,h);
};
const oldFill = CanvasRenderingContext2D.prototype.fill;
CanvasRenderingContext2D.prototype.fill = function(...args) {
    const isWeapon = weaponCanvas===this.canvas;
    const isRcs = rcs.has(this.canvas);
    if (!isWeapon && !isRcs) return oldFill.apply(this,args);
    if (isWeapon) weaponCanvas=null;
    const old=this.fillStyle;
    try {
        const gradient=this.createLinearGradient(0,0,this.canvas.width,0);
        gradient.addColorStop(0,'rgba(5,23,25,.94)'); gradient.addColorStop(.5,'rgba(16,55,50,.92)'); gradient.addColorStop(1,'rgba(5,23,25,.94)');
        this.fillStyle=gradient;
        const result=oldFill.apply(this,args);
        this.save(); try {this.strokeStyle='rgba(105,227,190,.8)';this.lineWidth=2;this.stroke();} finally {this.restore();}
        return result;
    } finally {this.fillStyle=old;}
};
})();

// =====================================================================
// MODULE 2: Survival/Team Chat
// =====================================================================
(function () {
    'use strict';

    // ===================== CONFIGURATION =====================
    // Enter the URL of your Render server here (with trailing /):
    const SERVER_URL = 'https://starblast-chat-client.onrender.com';
    const SOCKET_IO_CDN = 'https://cdn.socket.io/4.6.1/socket.io.min.js';

    const MAX_MESSAGES = 50;
    const MAX_MSG_LEN = 200;
    const SEND_COOLDOWN = 600;       // ms between two messages
    const VERIFY_COOLDOWN = 5000;    // ms between two /verify attempts
    const CODE_REGEX = /^[A-Z0-9]{9}$/;
    const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

    const FONT_SIZES = ['11px', '12px', '13px', '14px', '15px', '16px', '17px', '18px', '19px', '20px'];
    const FONT_FAMILIES = [
        { value: 'Arial, sans-serif', label: 'Arial' },
        { value: "'Courier New', monospace", label: 'Courier New' },
        { value: 'Georgia, serif', label: 'Georgia' },
        { value: "'Times New Roman', serif", label: 'Times New Roman' },
        { value: 'Verdana, sans-serif', label: 'Verdana' },
        { value: "'Comic Sans MS', cursive", label: 'Comic Sans MS' },
        { value: 'Impact, fantasy', label: 'Impact' }
    ];

    // ===================== STATE (local, not reachable via window) =====================
    const state = {
        socket: null,
        connected: false,
        verified: false,
        pendingCode: null,
        announceVerified: false,
        lastVerifyAttempt: 0,
        lastSend: 0,
        errorShown: false,
        scriptLoading: false,
        onlineCount: 0,
        inputOpen: false,
        settings: null,
        fallbackName: null,
        keysBound: false
    };

    const $ = (id) => document.getElementById(id);
    const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

    // ===================== STORAGE =====================
    function storageGet(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }
    function storageSet(key, value) {
        try { localStorage.setItem(key, value); } catch (e) { console.log('Could not save', key); }
    }
    function storageRemove(key) {
        try { localStorage.removeItem(key); } catch (e) { console.log('Could not remove', key); }
    }

    if (storageGet('survivalchat') === null) storageSet('survivalchat', 'true');
    const isChatEnabled = () => storageGet('survivalchat') === 'true';

    function getUsername() {
        const stored = storageGet('lastNickname');
        if (stored && stored.trim()) return stored.trim().slice(0, 24);
        if (!state.fallbackName) state.fallbackName = 'Player_' + Math.floor(Math.random() * 10000);
        return state.fallbackName;
    }

    function getStoredCode() {
        const code = storageGet('chatAccessCode');
        return code && CODE_REGEX.test(code) ? code : null;
    }
    const saveCode = (code) => storageSet('chatAccessCode', code.toUpperCase());
    const clearCode = () => storageRemove('chatAccessCode');

    // ===================== SETTINGS =====================
    function defaultSettings() {
        return {
            fontSize: '13px',
            opacity: '0.75',
            chatColor: '#00ff88',
            showBorder: true,
            fontFamily: 'Arial, sans-serif',
            nameColor: '#ffffff',
            nameBold: true
        };
    }

    // Validates every value so nothing unexpected from storage ends up in HTML/CSS
    function sanitizeSettings(raw) {
        const d = defaultSettings();
        const s = raw && typeof raw === 'object' ? raw : {};
        const opacity = parseFloat(s.opacity);
        return {
            fontSize: FONT_SIZES.includes(s.fontSize) ? s.fontSize : d.fontSize,
            opacity: opacity >= 0.2 && opacity <= 1 ? String(opacity) : d.opacity,
            chatColor: HEX_COLOR.test(s.chatColor) ? s.chatColor : d.chatColor,
            nameColor: HEX_COLOR.test(s.nameColor) ? s.nameColor : d.nameColor,
            showBorder: typeof s.showBorder === 'boolean' ? s.showBorder : d.showBorder,
            fontFamily: FONT_FAMILIES.some((f) => f.value === s.fontFamily) ? s.fontFamily : d.fontFamily,
            nameBold: typeof s.nameBold === 'boolean' ? s.nameBold : d.nameBold
        };
    }

    function loadSettings() {
        try {
            const saved = storageGet('chatSettings');
            if (saved) return sanitizeSettings(JSON.parse(saved));
        } catch (e) {
            console.log('Could not load settings');
        }
        return defaultSettings();
    }

    function saveSettings(settings) {
        storageSet('chatSettings', JSON.stringify(settings));
    }

    function applySettings(s) {
        const box = $('survival-chatbox');
        const area = $('chat-messages');
        const header = $('chat-header');
        const input = $('chat-input');
        const separator = $('chat-separator');

        if (box) {
            box.style.opacity = state.inputOpen && !$('chat-settings-overlay') ? '1' : s.opacity;
            box.style.borderColor = s.showBorder ? s.chatColor : 'transparent';
            box.style.fontFamily = s.fontFamily;
        }
        if (area) {
            area.style.fontSize = s.fontSize;
            area.style.fontFamily = s.fontFamily;
            area.querySelectorAll('.chat-name').forEach((el) => {
                el.style.fontWeight = s.nameBold ? 'bold' : 'normal';
            });
        }
        if (header) header.style.color = s.chatColor;
        if (separator) separator.style.backgroundColor = s.showBorder ? s.chatColor : 'transparent';
        if (input) {
            input.style.borderColor = s.chatColor;
            input.style.fontFamily = s.fontFamily;
        }
        const sb = $('chat-scrollbar-style');
        if (sb) {
            sb.textContent =
                '#chat-messages::-webkit-scrollbar-thumb{background-color:' + s.chatColor + ';border-radius:3px;}' +
                '#chat-messages::-webkit-scrollbar-thumb:hover{background-color:' + s.chatColor + 'cc;}';
        }
    }

    // ===================== DISPLAY MESSAGES =====================
    function appendMessage(area, el) {
        area.appendChild(el);
        while (area.children.length > MAX_MESSAGES) area.removeChild(area.firstChild);
        requestAnimationFrame(() => area.scrollTo({ top: area.scrollHeight, behavior: 'smooth' }));
    }

    function addSystemMessage(text) {
        const area = $('chat-messages');
        if (!area) return;
        const el = document.createElement('div');
        el.className = 'chat-system chat-message-fadein';
        el.textContent = String(text);
        appendMessage(area, el);
    }

    // textContent instead of innerHTML: messages cannot inject HTML/script
    function addChatMessage(sender, message, nameColor, senderId) {
        const area = $('chat-messages');
        if (!area) return;

        const el = document.createElement('div');
        el.className = 'chat-message-fadein';

        const nameEl = document.createElement('span');
        nameEl.className = 'chat-name';
        nameEl.style.color = HEX_COLOR.test(nameColor) ? nameColor : '#ffffff';
        nameEl.style.fontWeight = state.settings && state.settings.nameBold ? 'bold' : 'normal';
        nameEl.textContent = String(sender).slice(0, 24) + ':';
        const senderStyle = senderId && state.socket && senderId === state.socket.id ? window.__squadStyle.read() : senderId ? window.__squadStyle.byId(senderId) : window.__squadStyle.byName(sender);
        window.__squadStyle.applyElement(nameEl, senderStyle);

        const textEl = document.createElement('span');
        textEl.style.color = '#ffffff';
        textEl.textContent = ' ' + String(message).slice(0, MAX_MSG_LEN);

        el.appendChild(nameEl);
        el.appendChild(textEl);
        appendMessage(area, el);
    }

    function updateOnlineCount(count) {
        state.onlineCount = Number.isFinite(count) ? count : 0;
        const headerText = $('chat-header-text');
        if (headerText) headerText.textContent = 'ANONYMOUS · ' + state.onlineCount;
    }

    function updateConnectionStatus(connected) {
        const indicator = $('connection-status');
        if (!indicator) return;
        indicator.style.backgroundColor = connected ? '#00ff88' : '#ff0000';
        indicator.title = connected ? 'Connected' : 'Not connected';
        indicator.classList.remove('connection-pulse', 'connection-disconnected');
        indicator.classList.add(connected ? 'connection-pulse' : 'connection-disconnected');
    }

    // ===================== SERVER CONNECTION =====================
    function autoVerify() {
        const code = getStoredCode();
        if (code && state.socket && state.connected) {
            state.socket.emit('verifyCode', { code: code, username: getUsername() });
        }
    }

    const SQUAD_SHORTCUTS_KEY = 'squadAlertShortcutsV1';
    const alertTypes = ['sun', 'leader', 'leaderAttack', 'help'];
    let shortcutCapture = null;
    let alertBannerTimer = null;
    function readShortcuts() {
        try { const x = JSON.parse(storageGet(SQUAD_SHORTCUTS_KEY) || '{}'); return x && typeof x === 'object' ? x : {}; } catch (_) { return {}; }
    }
    function showSquadAlert(data) {
        if (!data || !['sun','leader','leaderAttack','help','custom'].includes(data.type) || typeof data.username !== 'string' || typeof data.message !== 'string') return;
        if (data.type === 'help' && typeof data.id === 'string' && window.AllyRadar) window.AllyRadar.help(data.id);
        if (!document.body) return;
        let el = document.getElementById('squad-alert-banner');
        if (!el) { el = document.createElement('div'); el.id = 'squad-alert-banner'; el.style.cssText = 'position:fixed;top:6%;left:50%;transform:translateX(-50%);z-index:10002;pointer-events:none;max-width:80vw;text-align:center;padding:12px 24px;border-radius:10px;background:rgba(5,12,18,.86);border:2px solid #35f6c1;color:white;font:bold 22px Arial,sans-serif;text-shadow:0 2px 5px black;box-shadow:0 0 18px rgba(0,0,0,.5)'; document.body.appendChild(el); }
        el.style.borderColor = data.type === 'help' ? '#ff4a4a' : '#35f6c1';
        const sender = document.createElement('span'); sender.textContent = data.username.slice(0,24);
        const senderStyle = data.id && state.socket && data.id === state.socket.id ? window.__squadStyle.read() : data.id ? window.__squadStyle.byId(data.id) : window.__squadStyle.byName(data.username);
        window.__squadStyle.applyElement(sender, senderStyle);
        el.replaceChildren(sender, document.createTextNode(': ' + data.message.slice(0,120)));
        el.style.display = 'block';
        clearTimeout(alertBannerTimer); alertBannerTimer = setTimeout(() => { el.style.display = 'none'; }, 6000);
    }
    function createSocket() {
        const socket = window.io(SERVER_URL, {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: Infinity,   // Render server needs up to ~1 min after sleeping
            reconnectionDelay: 1000,
            reconnectionDelayMax: 10000,
            timeout: 20000
        });
        state.socket = socket;

        let styleTimer = null;
        const sendStyle = () => {
            clearTimeout(styleTimer);
            styleTimer = setTimeout(() => {
                if (state.verified && socket.connected) {
                    const style = {...window.__squadStyle.read()};
                    if (style.banner !== 'image') style.image = '';
                    socket.emit('nameStyle', {name: window.__squadGameName || getUsername(), style});
                }
            }, 750);
        };
        window.addEventListener('squad-style-changed', sendStyle);
        window.addEventListener('squad-name-changed', sendStyle);
        socket.on('nameStyles', items => { if (Array.isArray(items)) items.forEach(window.__squadStyle.set); });
        socket.on('nameStyle', window.__squadStyle.set);
        let presetTimer = null, sharedAvailable = false;
        window.__syncPresets = () => {
            clearTimeout(presetTimer);
            presetTimer = setTimeout(() => {
                if (!state.verified || !socket.connected || !sharedAvailable) return;
                try {
                    const saved = JSON.parse(localStorage.getItem('sbShipPresets') || '{}');
                    const entries = Object.entries(saved).filter(([name, preset]) => typeof name === 'string' && preset && typeof preset === 'object').map(([name, preset]) => ({name, preset}));
                    for (let i = 0; i < entries.length; i += 100) socket.emit('sharePresets', entries.slice(i, i + 100));
                } catch (_) { addSystemMessage('Could not sync local presets.'); }
            }, 750);
        };
        socket.on('sharedPresetsStatus', data => { sharedAvailable = !!(data && data.available); if (sharedAvailable) window.__syncPresets(); });
        socket.on('sharedPresets', data => {
            window.__sharedPresetItems = data && Array.isArray(data.presets) ? data.presets : [];
            window.dispatchEvent(new Event('shared-presets-updated'));
        });
        socket.on('sharedPresetsError', data => addSystemMessage(data && data.message || 'Shared presets unavailable.'));

        socket.on('squadAlert', (d) => { if (state.verified) showSquadAlert(d); });
        socket.on('allyPos', (d) => window.AllyRadar && AllyRadar.report(d.id, d));
        socket.on('allyGone', (d) => { if (d && d.id) window.__squadStyle.drop(d.id); if (d && window.AllyRadar) AllyRadar.drop(d.id); });
        window.__sendAllyPos = (p) => { if (state.verified && socket.connected) socket.emit('allyPos', p); };

        socket.on('connect', () => {
            state.connected = true;
            state.errorShown = false;
            updateConnectionStatus(true);
            autoVerify(); // also applies after every reconnect
        });

        socket.on('verifyRequired', (data) => {
            state.verified = false;
            if (!getStoredCode() && data && data.message) addSystemMessage(data.message);
        });

        socket.on('verifySuccess', () => {
            state.verified = true;
            sendStyle();
            if (state.pendingCode) {
                saveCode(state.pendingCode);
                state.pendingCode = null;
                state.announceVerified = true;
            }
        });

        socket.on('verifyFailed', (data) => {
            state.verified = false;
            state.pendingCode = null;
            addSystemMessage('❌ ' + ((data && data.message) || 'Verification failed'));
            if (data && data.invalid) {
                clearCode(); // don't resend an invalid code on every reconnect
                addSystemMessage('Please verify with /verify CODE');
                addSystemMessage('Example: /verify A3K9X7M2B');
            }
        });

        socket.on('welcome', (data) => {
            const area = $('chat-messages');
            if (area) area.textContent = ''; // rebuild history, no duplicates after reconnect
            updateOnlineCount(data && Array.isArray(data.onlineUsers) ? data.onlineUsers.length : 0);
            if (data && Array.isArray(data.history)) {
                data.history.forEach((m) => addChatMessage(m.username, m.message, m.nameColor, m.id));
            }
            if (state.announceVerified) {
                state.announceVerified = false;
                addSystemMessage('✅ Verified!');
            }
        });

        socket.on('newMessage', (data) => {
            if (state.verified && data) addChatMessage(data.username, data.message, data.nameColor, data.id);
        });

        socket.on('userJoined', (data) => {
            if (state.verified && data) addSystemMessage(data.message);
        });

        socket.on('userLeft', (data) => {
            if (state.verified && data) addSystemMessage(data.message);
        });

        socket.on('chatError', (data) => {
            if (data && data.message) addSystemMessage('⚠️ ' + data.message);
        });

        socket.on('onlineCountUpdate', (data) => {
            if (data) updateOnlineCount(data.count);
        });

        socket.on('disconnect', (reason) => {
            state.connected = false;
            state.verified = false;
            window.__squadStyle.clear();
            updateConnectionStatus(false);
            if (reason !== 'io client disconnect') {
                addSystemMessage('Connection lost. Reconnecting...');
            }
        });

        socket.on('connect_error', () => {
            state.connected = false;
            updateConnectionStatus(false);
            if (!state.errorShown) {
                state.errorShown = true;
                addSystemMessage('Cannot reach server (it may be waking up - this can take up to a minute)...');
            }
        });
    }

    function connectToServer() {
        if (typeof window.io !== 'function') {
            if (state.scriptLoading) return;
            state.scriptLoading = true;
            const script = document.createElement('script');
            script.src = SOCKET_IO_CDN;
            script.onload = () => {
                state.scriptLoading = false;
                if ($('survival-chatbox')) connectToServer();
            };
            script.onerror = () => {
                state.scriptLoading = false;
                addSystemMessage('Could not load the chat library.');
            };
            document.head.appendChild(script);
            return;
        }

        if (!state.socket) {
            createSocket();
            return;
        }

        // Socket already exists (new game): reconnect or re-verify so that
        // the server sends history and online count for the new chatbox
        if (state.socket.connected) {
            state.connected = true;
            updateConnectionStatus(true);
            autoVerify();
        } else {
            state.socket.connect();
        }
    }

    function disconnectFromServer() {
        if (state.socket) state.socket.disconnect();
        state.connected = false;
        state.verified = false;
        state.pendingCode = null;
    }

    function sendChatMessage(message) {
        if (!state.socket || !state.connected) {
            addSystemMessage('Not connected to server!');
            return;
        }
        if (!state.verified) {
            addSystemMessage('You must be verified to send messages! Use /verify CODE');
            return;
        }
        const now = Date.now();
        if (now - state.lastSend < SEND_COOLDOWN) return;
        state.lastSend = now;

        state.socket.emit('chatMessage', {
            message: message.slice(0, MAX_MSG_LEN),
            nameColor: state.settings.nameColor
        });
    }

    function handleVerifyCommand(rawCode) {
        const code = String(rawCode || '').trim().toUpperCase();

        if (!CODE_REGEX.test(code)) {
            addSystemMessage('❌ Code must be 9 characters (numbers + letters)');
            return;
        }
        if (!state.socket || !state.connected) {
            addSystemMessage('Not connected to server!');
            return;
        }
        const now = Date.now();
        const wait = VERIFY_COOLDOWN - (now - state.lastVerifyAttempt);
        if (wait > 0) {
            addSystemMessage('⏱️ Please wait ' + Math.ceil(wait / 1000) + ' seconds...');
            return;
        }
        state.lastVerifyAttempt = now;
        state.pendingCode = code; // only saved after success

        addSystemMessage('🔐 Verifying code...');
        state.socket.emit('verifyCode', { code: code, username: getUsername() });
    }

    // ===================== CHATBOX UI =====================
    function ensureStyles() {
        if ($('chat-base-style')) return;

        const style = document.createElement('style');
        style.id = 'chat-base-style';
        style.textContent = [
            '#chat-input::placeholder{color:#fff;font-size:12px;}',
            '#chat-messages::-webkit-scrollbar{width:6px;}',
            '#chat-messages::-webkit-scrollbar-track{background:transparent;}',
            '#chat-messages div{margin-bottom:1px;overflow-wrap:anywhere;}',
            '.chat-system{color:#ffaa00;font-style:italic;}',
            '.connection-pulse{animation:chatPulse 2s ease-in-out infinite;}',
            '@keyframes chatPulse{0%,100%{box-shadow:0 0 0 0 rgba(0,255,136,0.7);}50%{box-shadow:0 0 0 4px rgba(0,255,136,0);}}',
            '.connection-disconnected{animation:chatDisconnectPulse 1s ease-in-out infinite;}',
            '@keyframes chatDisconnectPulse{0%,100%{box-shadow:0 0 0 0 rgba(255,0,0,0.7);}50%{box-shadow:0 0 0 4px rgba(255,0,0,0);}}',
            '.chat-message-fadein{animation:chatFadeIn 0.5s ease-in-out;}',
            '@keyframes chatFadeIn{0%{opacity:0;transform:translateY(10px);}100%{opacity:1;transform:translateY(0);}}',
            '#chat-settings-window{accent-color:#00ff88;}',
            '#chat-settings-window h3{color:#9dffe0;font-size:15px;margin:0 0 8px;letter-spacing:.04em;}',
            '#chat-settings-window p{color:#bfe9dd;font-size:13px;margin:8px 0;}',
            '#chat-settings-window label{color:#dff8f1;}',
            '#chat-settings-window select{background:#152424;color:#e9fff8;border:1px solid rgba(103,226,190,.45);border-radius:5px;padding:5px 6px;font-size:13px;}',
            '#chat-settings-window input[type=color]{width:38px;height:26px;padding:0;border:1px solid rgba(103,226,190,.45);border-radius:5px;background:#152424;cursor:pointer;vertical-align:middle;}',
            '#chat-settings-window input[type=range]{vertical-align:middle;}',
            '#chat-settings-window input[type=file]{color:#bfe9dd;font-size:12px;max-width:100%;}',
            '#chat-settings-window section button{background:#152424;color:#e9fff8;border:1px solid rgba(103,226,190,.45);border-radius:6px;}',
            '#chat-settings-window section button:hover{border-color:#a3ffe2;filter:brightness(1.15);}',
            '#chat-settings-window ::-webkit-scrollbar{width:8px;}',
            '#chat-settings-window ::-webkit-scrollbar-thumb{background:rgba(103,226,190,.4);border-radius:4px;}',
            '#chat-settings-window ::-webkit-scrollbar-track{background:transparent;}'
        ].join('\n');
        document.head.appendChild(style);

        const scrollbarStyle = document.createElement('style');
        scrollbarStyle.id = 'chat-scrollbar-style';
        document.head.appendChild(scrollbarStyle);
    }

    function createChatbox() {
        ensureStyles();

        const box = document.createElement('div');
        box.id = 'survival-chatbox';
box.style.cssText = 'position:fixed;bottom:20px;right:20px;width:459px;height:188px;box-sizing:border-box;background:transparent;border:2px solid #00ff88;border-radius:8px;font-family:Arial,sans-serif;z-index:9998;display:flex;flex-direction:column;transition:opacity 0.2s ease;opacity:0.75;pointer-events:none';
        const header = document.createElement('div');
        header.id = 'chat-header';
        header.style.cssText = 'color:#00ff88;font-size:14px;font-weight:bold;padding:4px 8px;text-shadow:2px 2px 4px black;display:flex;justify-content:space-between;align-items:center';

        const headerText = document.createElement('span');
        headerText.id = 'chat-header-text';
        headerText.textContent = 'ANONYMOUS · ' + state.onlineCount;
        header.appendChild(headerText);

        const status = document.createElement('span');
        status.id = 'connection-status';
        status.style.cssText = 'width:8px;height:8px;border-radius:50%;background-color:#ff0000;transition:background-color 0.3s ease';
        status.title = 'Not connected';
        header.appendChild(status);
        box.appendChild(header);

        const separator = document.createElement('div');
        separator.id = 'chat-separator';
        separator.style.cssText = 'height:1px;background-color:#00ff88;margin:0 4px';
        box.appendChild(separator);

        const area = document.createElement('div');
        area.id = 'chat-messages';
        area.style.cssText = 'flex:1;padding:4px 6px;overflow-y:hidden;color:#ffffff;font-size:13px;line-height:1.3;scroll-behavior:smooth';
        box.appendChild(area);

        let scrollTimeout;
        area.addEventListener('wheel', (e) => {
            e.preventDefault();
            area.scrollTop += e.deltaY * 0.5;
            area.style.scrollBehavior = 'auto';
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => { area.style.scrollBehavior = 'smooth'; }, 150);
        }, { passive: false });

        const inputContainer = document.createElement('div');
        inputContainer.id = 'chat-input-container';
        inputContainer.style.cssText = 'display:none;padding:6px;flex-direction:row;gap:4px';

        const input = document.createElement('input');
        input.id = 'chat-input';
        input.type = 'text';
        input.maxLength = MAX_MSG_LEN;
        input.autocomplete = 'off';
        input.placeholder = 'Type a message...';
        input.style.cssText = 'flex:1;background:rgba(0,0,0,0);border:1px solid #00ff88;border-radius:4px;color:#ffffff;padding:8px;font-size:12px;outline:none';
        inputContainer.appendChild(input);
        box.appendChild(inputContainer);

        document.body.appendChild(box);
        updateConnectionStatus(state.connected);
        return box;
    }

    function removeChatbox() {
        const box = $('survival-chatbox');
        if (box) box.remove();
        const overlay = $('chat-resize-overlay');
        if (overlay) overlay.style.display = 'none';
        state.inputOpen = false;
    }

    function openInput() {
        const box = $('survival-chatbox');
        const container = $('chat-input-container');
        const area = $('chat-messages');
        const input = $('chat-input');
        if (!box || !container || !area || !input || box.style.display === 'none') return;

        state.inputOpen = true;
        box.style.opacity = '1';
        box.style.pointerEvents = 'auto';
        container.style.display = 'flex';
        area.style.overflowY = 'auto';
        input.focus();
    }

    function closeInput() {
        const box = $('survival-chatbox');
        const container = $('chat-input-container');
        const area = $('chat-messages');
        const input = $('chat-input');
        state.inputOpen = false;
        if (!box || !container || !area || !input) return;

        box.style.opacity = state.settings.opacity;
        box.style.pointerEvents = 'none';
        container.style.display = 'none';
        area.style.overflowY = 'hidden';
        input.blur();
    }

    function handleInput(message) {
        if (message === '/alert' || message.startsWith('/alert ')) {
            const content = message.slice(6).trim();
            if (!content) { addSystemMessage('Usage: /alert MESSAGE'); return; }
            if (!state.socket || !state.socket.connected || !state.verified) { addSystemMessage('Connect and verify before sending an alert.'); return; }
            state.socket.emit('squadAlert', { type: 'custom', message: content.slice(0, 120) });
        } else if (message === '/settings') {
            openSettingsWindow();
        } else if (message === '/verify') {
            addSystemMessage('Usage: /verify CODE');
        } else if (message.startsWith('/verify ')) {
            handleVerifyCommand(message.substring(8));
        } else if (message === '/help') {
            addSystemMessage('━━━━━━━━ CHAT COMMANDS ━━━━━━━━');
            addSystemMessage('🔒 /verify CODE - Verify with code');
            addSystemMessage('⚙️  /settings - Open settings menu');
            addSystemMessage('🚨 /alert MESSAGE - Send a squad alert');
            addSystemMessage('❓ /help - Show this help');
            addSystemMessage('━━━━━━ KEYBOARD SHORTCUTS ━━━━━━');
            addSystemMessage('⌨️  Enter - Open/write chat');
            addSystemMessage('⌨️  Esc - Close chat input');
            addSystemMessage('⌨️  Shift+Enter - Hide/show chat');
            addSystemMessage('⌨️  F1 - Resize mode (change position/size)');
            addSystemMessage('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        } else if (message.startsWith('/')) {
            addSystemMessage('Unknown command. Type /help');
        } else {
            sendChatMessage(message);
        }
    }

    function setupInputEvents() {
        const input = $('chat-input');
        if (!input) return;

        // Keys in the chat field must not leak into the game
        ['keydown', 'keyup', 'keypress'].forEach((ev) => {
            input.addEventListener(ev, (e) => e.stopPropagation());
        });

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                const message = input.value.trim();
                input.value = '';
                closeInput();
                if (message) handleInput(message);
            } else if (e.key === 'Escape') {
                e.preventDefault();
                input.value = '';
                closeInput();
            }
        });
    }

    // Global shortcuts: registered only ONCE
    function bindGlobalKeys() {
        if (state.keysBound) return;
        state.keysBound = true;

        document.addEventListener('keydown', (e) => {
            const box = $('survival-chatbox');
            const resizing = resizeOverlayVisible();
            if (shortcutCapture || document.getElementById('chat-settings-overlay')) return;
            const target = e.target;
            if (!e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey && target && !/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) && !target.isContentEditable) {
                const bindings = readShortcuts();
                const type = alertTypes.find(k => bindings[k] && bindings[k] === e.code);
                if (type && state.socket && state.socket.connected && state.verified) {
                    e.preventDefault(); e.stopPropagation(); state.socket.emit('squadAlert', { type }); return;
                }
            }

            if (e.key === 'F1') {
                if (!box && !resizing) return;
                e.preventDefault();
                toggleResizeMode();
                return;
            }

            if (e.key !== 'Enter' || !box || resizing) return;

            const t = e.target;
            if (t && t.id === 'chat-input') return; // the input field handles this itself
            if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;

            e.preventDefault();
            e.stopPropagation();

            if (e.shiftKey) {
                if (box.style.display === 'none') {
                    box.style.display = 'flex';
                    closeInput();
                } else {
                    closeInput();
                    box.style.display = 'none';
                }
            } else {
                openInput();
            }
        }, true);
    }

    // ===================== POSITION / SIZE =====================
    function applySavedChatboxConfig() {
        const box = $('survival-chatbox');
        if (!box) return;

        let cfg = null;
        try { cfg = JSON.parse(storageGet('chatboxConfig') || 'null'); } catch (e) { cfg = null; }
        if (!cfg || typeof cfg !== 'object') return;

        const px = (v) => {
            const m = /^(-?\d+(?:\.\d+)?)px$/.exec(String(v));
            return m ? parseFloat(m[1]) : null;
        };
        let left = px(cfg.left), top = px(cfg.top), width = px(cfg.width), height = px(cfg.height);
        if ([left, top, width, height].some((v) => v === null)) return;

        // Limit to the visible area (e.g. with a smaller window)
        width = clamp(width, 200, window.innerWidth);
        height = clamp(height, 100, window.innerHeight);
        left = clamp(left, 0, Math.max(0, window.innerWidth - width));
        top = clamp(top, 0, Math.max(0, window.innerHeight - height));

        box.style.left = left + 'px';
        box.style.top = top + 'px';
        box.style.width = width + 'px';
        box.style.height = height + 'px';
        box.style.right = 'auto';
        box.style.bottom = 'auto';
    }

    // Keep a moved/resized chatbox inside the window when it shrinks.
    function clampChatboxToViewport() {
        const box = $('survival-chatbox');
        if (!box || !box.style.left || box.style.left === 'auto') return; // default (bottom-right) stays anchored
        const width = clamp(box.offsetWidth, 200, window.innerWidth);
        const height = clamp(box.offsetHeight, 100, window.innerHeight);
        box.style.width = width + 'px';
        box.style.height = height + 'px';
        box.style.left = clamp(parseFloat(box.style.left) || 0, 0, Math.max(0, window.innerWidth - width)) + 'px';
        box.style.top = clamp(parseFloat(box.style.top) || 0, 0, Math.max(0, window.innerHeight - height)) + 'px';
    }
    if (!window.__anonChatboxClamp) { window.__anonChatboxClamp = true; addEventListener('resize', clampChatboxToViewport); }

    function resizeOverlayVisible() {
        const o = $('chat-resize-overlay');
        return !!o && o.style.display === 'block';
    }

    function createResizeOverlay() {
        const overlay = document.createElement('div');
        overlay.id = 'chat-resize-overlay';
        overlay.textContent = 'Drag to move - resize at bottom-right - press F1 to save';
        overlay.style.cssText = [
            'position:fixed', 'display:none', 'background:white', 'opacity:0.5',
            'border:2px dashed black', 'z-index:10000', 'resize:both', 'overflow:auto',
            'cursor:move', 'min-width:200px', 'min-height:100px', 'color:black',
            'font:12px Arial,sans-serif', 'padding:6px', 'box-sizing:border-box', 'user-select:none'
        ].join(';');
        document.body.appendChild(overlay);

        let dragging = false, offsetX = 0, offsetY = 0;
        overlay.addEventListener('mousedown', (e) => {
            if (e.target !== overlay) return;
            const rect = overlay.getBoundingClientRect();
            const onResizeHandle = e.clientX > rect.right - 15 && e.clientY > rect.bottom - 15;
            if (onResizeHandle) return;
            dragging = true;
            offsetX = e.clientX - overlay.offsetLeft;
            offsetY = e.clientY - overlay.offsetTop;
            e.preventDefault();
        });
        document.addEventListener('mousemove', (e) => {
            if (!dragging) return;
            const maxLeft = Math.max(0, window.innerWidth - overlay.offsetWidth);
            const maxTop = Math.max(0, window.innerHeight - overlay.offsetHeight);
            overlay.style.left = clamp(e.clientX - offsetX, 0, maxLeft) + 'px';
            overlay.style.top = clamp(e.clientY - offsetY, 0, maxTop) + 'px';
        });
        document.addEventListener('mouseup', () => { dragging = false; });
        return overlay;
    }

    function toggleResizeMode() {
        const box = $('survival-chatbox');
        const overlay = $('chat-resize-overlay') || createResizeOverlay();

        if (!resizeOverlayVisible()) {
            if (!box) return;
            closeInput();
            const rect = box.getBoundingClientRect();
            overlay.style.left = rect.left + 'px';
            overlay.style.top = rect.top + 'px';
            overlay.style.width = rect.width + 'px';
            overlay.style.height = rect.height + 'px';
            overlay.style.display = 'block';
            box.style.display = 'none';
        } else {
            const rect = overlay.getBoundingClientRect();
            overlay.style.display = 'none';
            if (!box) return;

            box.style.left = Math.round(rect.left) + 'px';
            box.style.top = Math.round(rect.top) + 'px';
            box.style.width = Math.round(rect.width) + 'px';
            box.style.height = Math.round(rect.height) + 'px';
            box.style.right = 'auto';
            box.style.bottom = 'auto';
            box.style.display = 'flex';

            storageSet('chatboxConfig', JSON.stringify({
                left: box.style.left,
                top: box.style.top,
                width: box.style.width,
                height: box.style.height
            }));
        }
    }

    // ===================== SETTINGS WINDOW =====================
    function openSettingsWindow() {
        const existing = $('chat-settings-overlay');
        if (existing) { existing.remove(); return; }

        const s = state.settings;

        const overlay = document.createElement('div');
        overlay.id = 'chat-settings-overlay';
        overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.7);z-index:10001;display:flex;justify-content:center;align-items:center;';

        const win = document.createElement('div');
        win.id = 'chat-settings-window';
        win.style.cssText = 'background:linear-gradient(145deg,#121c20,#080d10);border:1px solid #32675c;border-radius:12px;padding:20px;width:400px;max-width:90%;max-height:90%;overflow-y:auto;color:#edf8f5;font-family:Arial,sans-serif;box-shadow:0 18px 60px rgba(0,0,0,.65);';

        const sizeOptions = FONT_SIZES
        .map((v) => '<option value="' + v + '">' + v + (v === '13px' ? ' (Normal)' : '') + '</option>')
        .join('');
        const familyOptions = FONT_FAMILIES
        .map((f) => '<option value="' + f.value.replace(/"/g, '&quot;') + '">' + f.label + '</option>')
        .join('');
        const opacityPct = Math.round(parseFloat(s.opacity) * 100);
        const fieldStyle = 'width:100%;padding:8px;background:#2a2a2a;color:#fff;border:1px solid #ffffff;border-radius:4px;';
        const colorStyle = 'width:100%;height:40px;border:1px solid #ffffff;border-radius:4px;background:#2a2a2a;cursor:pointer;';

        win.innerHTML =
            '<h2 style="color:#d8fff4;margin-top:0;text-align:center;font-size:22px;letter-spacing:2px;">ANONYMOUS</h2><p style="text-align:center;color:#8eb5a9;margin-top:-10px">Chat settings</p>' +

            '<div style="margin-bottom:15px;"><label style="display:block;margin-bottom:5px;">Font Size:</label>' +
            '<select id="setting-fontsize" style="' + fieldStyle + '">' + sizeOptions + '</select></div>' +

            '<div style="margin-bottom:15px;"><label style="display:block;margin-bottom:5px;">Opacity: <span id="opacity-value">' + opacityPct + '%</span></label>' +
            '<input type="range" id="setting-opacity" min="20" max="100" value="' + opacityPct + '" style="width:100%;"></div>' +

            '<div style="margin-bottom:15px;"><label style="display:block;margin-bottom:5px;">Chat Border Color:</label>' +
            '<input type="color" id="setting-color" value="' + s.chatColor + '" style="' + colorStyle + '"></div>' +

            '<div style="margin-bottom:15px;"><label style="display:block;margin-bottom:5px;">Your Name Color:</label>' +
            '<input type="color" id="setting-namecolor" value="' + s.nameColor + '" style="' + colorStyle + '"></div>' +

            '<div style="margin-bottom:15px;"><label style="display:flex;align-items:center;cursor:pointer;">' +
            '<input type="checkbox" id="setting-namebold" ' + (s.nameBold ? 'checked' : '') + ' style="margin-right:10px;width:18px;height:18px;cursor:pointer;">Bold Names</label></div>' +

            '<div style="margin-bottom:15px;"><label style="display:flex;align-items:center;cursor:pointer;">' +
            '<input type="checkbox" id="setting-border" ' + (s.showBorder ? 'checked' : '') + ' style="margin-right:10px;width:18px;height:18px;cursor:pointer;">Show Chat Border</label></div>' +

            '<div style="margin-bottom:20px;"><label style="display:block;margin-bottom:5px;">Font Family:</label>' +
            '<select id="setting-fontfamily" style="' + fieldStyle + '">' + familyOptions + '</select></div>' +

            '<div style="display:flex;gap:10px;margin-top:20px;">' +
            '<button id="settings-reset" style="flex:1;padding:10px;background:#ff4444;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;">🔄 Reset</button>' +
            '<button id="settings-save" style="flex:1;padding:10px;background:#ffffff;color:#000;border:none;border-radius:6px;cursor:pointer;font-weight:bold;">💾 Save</button>' +
            '<button id="settings-close" style="flex:1;padding:10px;background:#666;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;">✖ Close</button>' +
            '</div>';

        // Shared name appearance; disabled until explicitly enabled by the player.
        const cosmetic = document.createElement('section');
        cosmetic.style.cssText = 'border-top:1px solid #555;margin-top:16px;padding-top:10px';
        cosmetic.innerHTML = '<h3>Name style</h3><p>Shared with verified client users. Banners appear on the leaderboard.</p>' +
            '<label><input type="checkbox" id="style-enabled"> Enable my style</label>' +
            '<p>Text colours <input type="color" id="style-color1"> <input type="color" id="style-color2"></p>' +
            '<p>Font <select id="style-font">' + window.__squadStyle.fonts.map(font => '<option>' + font + '</option>').join('') + '</select></p>' +
            '<p>Banner <select id="style-banner"><option value="none">None</option><option value="plate">Plate</option><option value="sweep">Sweep</option><option value="neon">Neon</option><option value="chevron">Chevron</option><option value="split">Split</option><option value="scan">Scan</option><option value="image">Picture</option></select> <input type="color" id="style-accent"></p>' +
            '<p><label>Banner opacity <input type="range" id="style-opacity" min="10" max="100" step="5"></label> <span id="style-opacity-value"></span></p>' +
            '<p><label>Banner picture <input type="file" id="style-image" accept="image/png,image/jpeg,image/webp"></label></p>' +
            '<div id="style-preview-row" style="padding:10px;margin:8px 0;border:1px solid #555;border-radius:5px;background:#101522"><span id="style-preview" style="font-size:18px;font-weight:bold">Your name preview</span></div><p id="style-image-status"></p>';
        const styleInput = id => cosmetic.querySelector('#style-' + id);
        const styleDraft = {...window.__squadStyle.read()};
        styleInput('enabled').checked = styleDraft.enabled;
        for (const field of ['color1','color2','accent','font','banner']) styleInput(field).value = styleDraft[field];
        styleInput('opacity').value = Math.round((Number.isFinite(styleDraft.opacity) ? styleDraft.opacity : 0.75) * 100);
        let imagePending = false;
        const previewStyle = () => {
            const current = {enabled:true, color1:styleInput('color1').value, color2:styleInput('color2').value, font:styleInput('font').value};
            const preview = styleInput('preview'); preview.textContent = window.__squadGameName || getUsername();
            styleInput('opacity-value').textContent = styleInput('opacity').value + '%';
            window.__squadStyle.applyElement(preview, current);
            const row = styleInput('preview-row'), banner = styleInput('banner').value, accent = styleInput('accent').value;
            row.style.background = '#101522';
            if (banner === 'image' && styleDraft.image) row.style.background = 'linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.25)), url("' + styleDraft.image + '") center / cover';
            else if (banner === 'split') row.style.background = 'linear-gradient(110deg,' + accent + ' 60%,' + current.color2 + ' 60%)';
            else if (banner !== 'none') row.style.background = 'linear-gradient(90deg,' + accent + ',#101522)';
            row.style.borderColor = banner === 'neon' ? accent : '#555';
        };
        cosmetic.addEventListener('input', previewStyle); previewStyle();
        styleInput('font').addEventListener('change', () => { const value = {...styleDraft, font:styleInput('font').value}; window.__squadStyle.loadFont(value.font); });
        styleInput('image').addEventListener('change', () => {
            const file = styleInput('image').files[0];
            if (!file) return;
            if (file.size > 2 * 1024 * 1024 || !/^image\/(jpeg|png|webp)$/.test(file.type)) { styleInput('image-status').textContent = 'Choose a PNG, JPEG or WebP up to 2 MB.'; return; }
            imagePending = true; styleInput('image-status').textContent = 'Checking image…';
            const reader = new FileReader();
            reader.onload = () => {
                const img = new Image();
                img.onload = () => {
                    if (img.naturalWidth > 4096 || img.naturalHeight > 4096) styleInput('image-status').textContent = 'Maximum image dimensions: 4096 × 4096.';
                    else { styleDraft.image = reader.result; styleInput('banner').value = 'image'; styleInput('image-status').textContent = 'Original picture ready.'; previewStyle(); }
                    imagePending = false;
                };
                img.onerror = () => { imagePending = false; styleInput('image-status').textContent = 'Could not load this picture.'; };
                img.src = reader.result;
            };
            reader.onerror = () => { imagePending = false; styleInput('image-status').textContent = 'Could not read this picture.'; };
            reader.readAsDataURL(file);
        });
        win.insertBefore(cosmetic, win.lastElementChild);

        // Alert shortcuts are unassigned by default to avoid taking over game controls.
        const shortcutSection = document.createElement('section');
        shortcutSection.style.cssText = 'border-top:1px solid #555;margin-top:16px;padding-top:10px';
        const title = document.createElement('h3'); title.textContent = 'Squad alert shortcuts'; shortcutSection.appendChild(title);
        const hint = document.createElement('p'); hint.textContent = 'Click a button and press a key. Use keys that do not conflict with game controls. Escape cancels.'; hint.style.fontSize = '12px'; shortcutSection.appendChild(hint);
        const pending = Object.assign({}, readShortcuts()), buttons = {};
        for (const [type, label] of [['sun','Meet at the sun'],['leader','Meet at the leader'],['leaderAttack','Attack the leader'],['help','I need help']]) {
            const row = document.createElement('div'); row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px;margin:8px 0';
            const text = document.createElement('span'); text.textContent = label;
            const button = document.createElement('button'); button.type = 'button'; button.style.cssText = 'min-width:130px;padding:7px;cursor:pointer'; button.textContent = pending[type] || 'Not assigned';
            button.addEventListener('click', () => { if (shortcutCapture && buttons[shortcutCapture]) buttons[shortcutCapture].textContent = pending[shortcutCapture] || 'Not assigned'; shortcutCapture = type; button.textContent = 'Press a key…'; button.focus(); });
            buttons[type] = button; row.append(text,button); shortcutSection.appendChild(row);
        }
        overlay.addEventListener('keydown', (e) => {
            if (!shortcutCapture) return;
            e.preventDefault(); e.stopImmediatePropagation();
            const type = shortcutCapture; shortcutCapture = null;
            if (e.code === 'Escape') { buttons[type].textContent = pending[type] || 'Not assigned'; return; }
            if (!e.code || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || /^(Enter|Space|Tab|F1)$/.test(e.code)) { buttons[type].textContent = pending[type] || 'Not assigned'; return; }
            for (const other of alertTypes) if (other !== type && pending[other] === e.code) { delete pending[other]; buttons[other].textContent = 'Not assigned'; }
            pending[type] = e.code; buttons[type].textContent = e.code;
        }, true);
        const resetShortcuts = document.createElement('button'); resetShortcuts.type='button'; resetShortcuts.textContent='Clear shortcuts'; resetShortcuts.addEventListener('click', () => { for (const type of alertTypes) { delete pending[type]; buttons[type].textContent = 'Not assigned'; } shortcutCapture = null; }); shortcutSection.appendChild(resetShortcuts);
        win.insertBefore(shortcutSection, win.lastElementChild);
        const saveButton = win.querySelector('#settings-save');
        saveButton.addEventListener('click', () => { storageSet(SQUAD_SHORTCUTS_KEY, JSON.stringify(pending)); shortcutCapture = null; });
        saveButton.addEventListener('click', () => {
            if (imagePending) return;
            styleDraft.enabled = styleInput('enabled').checked;
            for (const field of ['color1','color2','accent','font','banner']) styleDraft[field] = styleInput(field).value;
            styleDraft.opacity = Number(styleInput('opacity').value) / 100;
            if (styleDraft.banner === 'image' && !styleDraft.image) styleDraft.banner = 'none';
            try { window.__squadStyle.save(styleDraft); }
            catch (_) { addSystemMessage('Could not save the name style. Try a smaller banner image.'); }
        });
        const closeShortcuts = () => { shortcutCapture = null; };
        win.querySelector('#settings-close').addEventListener('click', closeShortcuts);
        overlay.addEventListener('click', e => { if (e.target === overlay) closeShortcuts(); });
        overlay.appendChild(win);
        document.body.appendChild(overlay);

        const el = (id) => $(id);
        el('setting-fontsize').value = s.fontSize;
        el('setting-fontfamily').value = s.fontFamily;

        el('setting-opacity').addEventListener('input', function () {
            el('opacity-value').textContent = this.value + '%';
        });

        const fillForm = (v) => {
            const pct = Math.round(parseFloat(v.opacity) * 100);
            el('setting-fontsize').value = v.fontSize;
            el('setting-opacity').value = pct;
            el('opacity-value').textContent = pct + '%';
            el('setting-color').value = v.chatColor;
            el('setting-namecolor').value = v.nameColor;
            el('setting-namebold').checked = v.nameBold;
            el('setting-border').checked = v.showBorder;
            el('setting-fontfamily').value = v.fontFamily;
        };

        // Changes are applied and saved as the user makes them.
        const applyLiveChatSettings = () => {
            const next = sanitizeSettings({
                fontSize: el('setting-fontsize').value,
                opacity: (el('setting-opacity').value / 100).toFixed(2),
                chatColor: el('setting-color').value,
                nameColor: el('setting-namecolor').value,
                showBorder: el('setting-border').checked,
                fontFamily: el('setting-fontfamily').value,
                nameBold: el('setting-namebold').checked
            });
            state.settings = next;
            saveSettings(next);
            applySettings(next);
        };
        for (const id of ['setting-fontsize','setting-opacity','setting-color','setting-namecolor','setting-namebold','setting-border','setting-fontfamily']) {
            el(id).addEventListener('input', applyLiveChatSettings);
            el(id).addEventListener('change', applyLiveChatSettings);
        }

        // Keys in the settings window must not go to the game; Esc closes it
        overlay.addEventListener('keydown', (e) => {
            e.stopPropagation();
            if (e.key === 'Escape') overlay.remove();
        });
        overlay.addEventListener('keyup', (e) => e.stopPropagation());

        overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

        el('settings-reset').addEventListener('click', () => {
            const defaults = defaultSettings();
            fillForm(defaults);
            state.settings = defaults;
            saveSettings(defaults);
            applySettings(defaults);
            addSystemMessage('✅ Settings reset to default!');
        });

        el('settings-save').addEventListener('click', () => {
            const next = sanitizeSettings({
                fontSize: el('setting-fontsize').value,
                opacity: (el('setting-opacity').value / 100).toFixed(2),
                chatColor: el('setting-color').value,
                nameColor: el('setting-namecolor').value,
                showBorder: el('setting-border').checked,
                fontFamily: el('setting-fontfamily').value,
                nameBold: el('setting-namebold').checked
            });
            state.settings = next;
            saveSettings(next);
            applySettings(next);
            addSystemMessage('✅ Settings saved successfully!');
            overlay.remove();
        });

        el('settings-close').addEventListener('click', () => overlay.remove());
    }

    // ===================== START / STOP =====================
    function startChat() {
        if (window.__anonWallpaper) window.__anonWallpaper.hide();
        removeChatbox();
        state.settings = loadSettings();
        createChatbox();
        applySavedChatboxConfig();
        setupInputEvents();
        bindGlobalKeys();
        applySettings(state.settings);
        connectToServer();
    }

    function stopChat() {
        removeChatbox();
        disconnectFromServer();
    }

    // Falling-code backdrop for the welcome menu (client theme). Sits above the game's
    // 3D menu scene (z-index 1) but under the menu UI (#overlay z-index 2); never over gameplay.
    function initWallpaper() {
        if (window.__anonWallpaper) return;
        const canvas = document.createElement('canvas');
        canvas.id = 'anon-wallpaper';
        canvas.style.cssText = 'position:fixed;inset:0;z-index:1;pointer-events:none;display:none';
        (document.body || document.documentElement).appendChild(canvas);
        const g = canvas.getContext('2d');
        const GLYPHS = 'アカサタナハマヤラワ0123456789ｱｶｻﾀﾅﾊﾏ<>{}[]/\\=+*#';
        let cols = [], fontSize = 16, vw = 0, vh = 0, visible = false, raf = 0, last = 0;
        function layout() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            vw = innerWidth; vh = innerHeight;
            canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            fontSize = Math.max(12, Math.round(vw / 90));
            cols = new Array(Math.ceil(vw / fontSize)).fill(0).map(() => Math.random() * -vh);
            g.fillStyle = '#030806'; g.fillRect(0, 0, vw, vh);
        }
        function frame(t) {
            raf = requestAnimationFrame(frame);
            if (document.hidden || t - last < 45) return;
            last = t;
            g.fillStyle = 'rgba(3,8,6,0.17)';
            g.fillRect(0, 0, vw, vh);
            g.font = fontSize + "px 'Courier New',monospace";
            g.textAlign = 'center';
            for (let i = 0; i < cols.length; i++) {
                const x = i * fontSize + fontSize / 2, y = cols[i];
                g.fillStyle = '#d6fff1';
                g.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], x, y);
                g.fillStyle = 'rgba(0,255,136,0.5)';
                g.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], x, y - fontSize);
                cols[i] = y > vh + Math.random() * 400 ? 0 : y + fontSize;
            }
        }
        function show() { if (visible) return; visible = true; canvas.style.display = 'block'; layout(); if (!raf) raf = requestAnimationFrame(frame); }
        function hide() { if (!visible) return; visible = false; canvas.style.display = 'none'; if (raf) { cancelAnimationFrame(raf); raf = 0; } }
        // The welcome menu form is only on screen in the menu (hidden during gameplay),
        // so its visibility is the reliable gate: the wallpaper never covers a live game.
        function inMenu() {
            const c = document.getElementById('content');
            if (!c) return false;
            const r = c.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && getComputedStyle(c).visibility !== 'hidden';
        }
        addEventListener('resize', () => { if (visible) layout(); });
        setInterval(() => { inMenu() ? show() : hide(); }, 400);
        if (inMenu()) show();
        window.__anonWallpaper = { show, hide };
    }

    // "Survival/Team Chat" entry in the Starblast menu
    function injectMenuSetting() {
        let attempts = 0;
        const timer = setInterval(() => {
            attempts++;
            if (attempts > 50) {
                clearInterval(timer);
                console.log('❌ Could not inject chat setting into menu');
                return;
            }
            try {
                const settings = window.module && window.module.exports && window.module.exports.settings;
                if (!settings) return;
                for (const key in settings) {
                    const setting = settings[key];
                    if (setting && setting.shake && !setting.survivalchat) {
                        setting.survivalchat = {
                            name: 'Survival/Team Chat',
                            value: storageGet('survivalchat') === 'true',
                            skipauto: true,
                            filter: 'default,app,mobile'
                        };
                        console.log('✅ Chat setting injected into menu');
                        clearInterval(timer);
                        return;
                    }
                }
            } catch (e) {
                console.log('Settings injection failed:', e);
            }
        }, 500);
    }

    function initSurvivalChat() {
        injectMenuSetting();
        try { initWallpaper(); } catch (e) {}

        let waitAttempts = 0;
        const MAX_WAIT_ATTEMPTS = 90;   // wait ~3 minutes for Starblast to initialize
        let currentGameId = null;

        const timer = setInterval(() => {
            try {
                const settings = window.module && window.module.exports && window.module.exports.settings;

                if (!settings) {
                    if (++waitAttempts > MAX_WAIT_ATTEMPTS) {
                        console.error('❌ Chat initialization failed: Starblast not found');
                        clearInterval(timer);
                    }
                    return;
                }

                // From here on, monitoring runs permanently (even if you only join a game late)
                if (!isChatEnabled()) {
                    if (currentGameId !== null || $('survival-chatbox')) stopChat();
                    currentGameId = null;
                    return;
                }

                for (const key in settings) {
                    const setting = settings[key];
                    const info = setting && setting.mode &&
                          setting.mode.id && setting.mode.id !== 'welcome' && setting.mode.game_info;
                    if (!info) continue;

                    const gameId = info.id || info.servertime;
                    if (info.servertime && gameId !== currentGameId) {
                        currentGameId = gameId;
                        console.log(setting.mode.id.toUpperCase() + ' detected - starting chat');
                        startChat();
                    }
                    return;
                }

                // No survival/team game anymore
                if (currentGameId !== null) {
                    currentGameId = null;
                    stopChat();
                }
            } catch (e) {
                console.log('Chat check error:', e);
            }
        }, 2000);
    }

    // The script runs at document-start (because of the presets). The chat needs
    // the finished DOM, so it only starts after DOMContentLoaded.
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSurvivalChat, { once: true });
    } else {
        initSurvivalChat();
    }
})();

// =====================================================================
// MODULE 3: Ally radar
// =====================================================================
(function () {
    "use strict";

    const TTL = 4000;
    const EDGE = 34;
    const SEND_MS = 85;
    const SMOOTH = 30;
    const EXTRAP = 0.2;
    const LAG = 0.06;
    const MOVE_MIN = 6;
    const MAP_CLAMP = 0.95;
    const COLORS = { leader: "#ffd23f", killer: "#ff5a5a", ally: "#00ff88" };

    const allies = new Map();
    const roles = new Map();
    const helpAlerts = new Map();
    let cv = null, ctx = null, H = null, coreRef = null;
    let hud = null, hudAt = 0, hooked = false, hookAt = 0, hookCore = null;
    let lastSend = 0, lastFrame = 0, lastPktSeen = 0, nativeGaps = [];

    // Socket.IO preserves event order. Retain received samples for a small
    // interpolation buffer; never predict positions beyond the latest sample.
    const RADAR_BUFFER_MS = 180;
    const RADAR_HISTORY_MS = 3000;
    function samplePosition(samples, time, size) {
        if (!samples.length) return null;
        if (time <= samples[0].t) return { x: samples[0].x, y: samples[0].y };
        const wrap = (v) => size > 0 ? v - size * Math.round(v / size) : v;
        for (let i = 1; i < samples.length; i++) {
            const a = samples[i - 1], b = samples[i];
            if (time <= b.t) {
                const span = b.t - a.t;
                if (span <= 0) return { x: b.x, y: b.y };
                const f = Math.max(0, Math.min(1, (time - a.t) / span));
                return { x: a.x + wrap(b.x - a.x) * f, y: a.y + wrap(b.y - a.y) * f };
            }
        }
        const last = samples[samples.length - 1];
        return { x: last.x, y: last.y };
    }
    // native radar position: interpolate between samples; if the next packet is late,
    // glide at the last velocity (capped) instead of freezing then jumping.
    const EXTRAP_CAP = 220;
    function nativeAt(samples, time) {
        const n = samples.length, last = samples[n - 1];
        if (time <= last.t) return samplePosition(samples, time, 2);
        const prev = samples[n - 2], dt = last.t - prev.t;
        if (dt <= 0) return { x: last.x, y: last.y };
        const over = Math.min(time - last.t, EXTRAP_CAP);
        const wrap = (v) => v - 2 * Math.round(v / 2);
        return { x: last.x + wrap(last.x - prev.x) / dt * over, y: last.y + wrap(last.y - prev.y) / dt * over };
    }
    const report = (id, d) => {
        if (!d || !Number.isFinite(d.x) || !Number.isFinite(d.y)) return;
        const now = Date.now();
        let a = allies.get(id);
        if (!a) {
            a = { name: d.name || '', gid: d.gid, x: d.x, y: d.y, vx: 0, vy: 0, t: now, samples: [] };
            allies.set(id, a);
        }
        a.name = d.name || a.name; a.gid = d.gid; a.t = now;
        const last = a.samples[a.samples.length - 1];
        if (last && last.t === now) { last.x = d.x; last.y = d.y; }
        else a.samples.push({ t: now, x: d.x, y: d.y });
        while (a.samples.length > 2 && (a.samples.length > 60 || a.samples[1].t < now - RADAR_HISTORY_MS)) a.samples.shift();
    };
    const drop = (id) => { allies.delete(id); helpAlerts.delete(id); };
    const help = (id) => { if (typeof id === 'string') helpAlerts.set(id, Date.now() + 12000); };
    const tag = (name, role) => { role ? roles.set(name, role) : roles.delete(name); };

    function resolveCore() {
        const s = window.module && window.module.exports && window.module.exports.settings;
        if (!s) return null;
        if (coreRef && coreRef.mode && coreRef.mode.game_info) return coreRef;
        for (const k in s) { const c = s[k]; if (c && c.mode && c.mode.game_info) return c; }
        return null;
    }

    function resolveSelf(core) {
        let status = null, world = null;
        for (const k in core) {
            const v = core[k];
            if (!v || typeof v !== "object") continue;
            if (!status && v.status && typeof v.status.x === "number" && typeof v.status.alive === "boolean") status = v.status;
            if (!world && v.collectibles && v.laserticles) world = v;
        }
        let cam = null;
        if (world) for (const k in world) { const v = world[k]; if (v && v.isCamera && typeof v.fov === "number") { cam = v; break; } }
        return status && cam ? { status, cam, world, size: core.size || (world && world.size) || 800 } : null;
    }

    // the game's radar points object (uniform "mypos"); its world matrix is the HUD pixel space
    function findHud(core) {
        if (hud && hud.node.parent && hud.node.material) return hud;
        const now = Date.now();
        if (now - hudAt < 1000) return null;
        hudAt = now;
        const seen = new Set();
        let node = null;
        (function walk(o, d) {
            if (!o || d > 10 || typeof o !== "object" || seen.has(o) || node) return;
            seen.add(o);
            if (seen.size > 15000) return;
            if (o.type === "Points" && o.material && o.material.uniforms && o.material.uniforms.mypos) { node = o; return; }
            for (const k in o) {
                let v;
                try { v = o[k]; } catch (e) { continue; }
                if (v && typeof v === "object" && !v.isVector3 && !v.isMatrix4 && !v.isBufferGeometry && !v.isMaterial && !ArrayBuffer.isView(v) && typeof v !== "function") walk(v, d + 1);
            }
        })(core.display && core.display.screen, 0);
        hud = node && node.parent ? { node, V: node.position.constructor } : null;
        return hud;
    }

    // read-only hook on the radar's ship update: record each player's fresh position by id (zero network delay). Never alters the radar.
    function installHook(core) {
        if (hooked && hookCore === core) return;
        const now = Date.now();
        if (now - hookAt < 1000) return;
        hookAt = now;
        const seen = new Set();
        let mgr = null;
        (function walk(o, d) {
            if (!o || d > 10 || typeof o !== "object" || seen.has(o) || mgr) return;
            seen.add(o);
            if (seen.size > 15000) return;
            if (typeof o.updateShips === "function" && o.material && o.material.uniforms && o.material.uniforms.mypos) { mgr = o; return; }
            for (const k in o) {
                let v;
                try { v = o[k]; } catch (e) { continue; }
                if (v && typeof v === "object" && !v.isVector3 && !v.isMatrix4 && !v.isBufferGeometry && !v.isMaterial && !ArrayBuffer.isView(v) && typeof v !== "function") walk(v, d + 1);
            }
        })(core.display && core.display.screen, 0);
        if (!mgr) return;
        const proto = Object.getPrototypeOf(mgr);
        if (!proto || typeof proto.updateShips !== "function") return;
        if (!proto.updateShips.__ally) {
            const orig = proto.updateShips;
            proto.updateShips = function (t) {
                try {
                    const m = {};
                    let n = 1;
                    while (n + 2 < t.byteLength) { m[t.getUint8(n)] = [t.getInt8(n + 1) / 128, t.getInt8(n + 2) / 128]; n += 3; }
                    window.__radarPkt = m;
                    window.__radarPktT = Date.now();
                    window.__radarPktSource = "anonymous";
                } catch (e) {}
                return orig.apply(this, arguments);
            };
            proto.updateShips.__ally = true;
        }
        // Normal leaderboard radar packets use 8 bytes per player in the
        // inspected game build. Detect the method by its structure, not its name.
        for (const key of Object.getOwnPropertyNames(proto)) {
            const fn = proto[key];
            if (typeof fn !== 'function' || fn.__allyNormal) continue;
            const source = Function.prototype.toString.call(fn);
            if (!/getUint8\(1\)/.test(source) || !/getInt8/.test(source) || !/posmap/.test(source) || !/\+=8/.test(source)) continue;
            proto[key] = function (data) {
                const result = fn.apply(this, arguments);
                try {
                    if (!data || typeof data.getUint8 !== 'function' || typeof data.getInt8 !== 'function' || data.byteLength < 2) return result;
                    const count = data.getUint8(1);
                    if (2 + count * 8 > data.byteLength) return result;
                    const positions = {};
                    for (let i = 0, offset = 2; i < count; i++, offset += 8) {
                        positions[data.getUint8(offset)] = [data.getInt8(offset + 1) / 128, data.getInt8(offset + 2) / 128];
                    }
                    window.__radarPkt = positions;
                    window.__radarPktT = Date.now();
                    window.__radarPktSource = 'normal';
                } catch (_) {}
                return result;
            };
            proto[key].__allyNormal = true;
            window.__radarNormalHookInstalled = true;
        }
        hooked = true;
        hookCore = core;
    }

    // Hide the radar title and edge marks, keeping the actual map and points.
    // Identify the HUD by its components rather than unrelated canvases.
    let simpleRadarHud = null, simpleRadarCore = null, simpleRadarSearchAt = 0, simpleRadarTexture = null, simpleRadarVersion = -1;
    function simplifyRadar(core, now) {
        try {
            // Team mode needs the game's system title and native radar frame.
            if (core && core.mode && core.mode.id === 'team') {
                if (simpleRadarHud) {
                    for (const component of [simpleRadarHud.systemname, simpleRadarHud.line]) {
                        if (!component) continue;
                        const mesh = Object.values(component).find(v => v && v.isMesh && v.material && v.geometry);
                        if (mesh) mesh.visible = true;
                    }
                }
                simpleRadarHud = null; simpleRadarCore = core; simpleRadarTexture = null; simpleRadarVersion = -1;
                return;
            }
            if (simpleRadarCore !== core) { simpleRadarCore = core; simpleRadarHud = null; simpleRadarTexture = null; simpleRadarSearchAt = 0; simpleRadarVersion = -1; }
            if ((!simpleRadarHud || !simpleRadarHud.background || !simpleRadarHud.background.canvas2 || !simpleRadarHud.background.texture2) && now - simpleRadarSearchAt >= 1000) {
                simpleRadarSearchAt = now;
                const seen = new Set(); let found = null;
                (function walk(o, depth) {
                    if (!o || typeof o !== 'object' || depth > 10 || seen.has(o) || found || seen.size > 15000) return;
                    seen.add(o);
                    if (o.systemname && o.line && o.background && o.background.canvas2 && o.background.texture2) { found = o; return; }
                    for (const k in o) { let v; try { v = o[k]; } catch (_) { continue; }
                        if (v && typeof v === 'object' && !v.isVector3 && !v.isMatrix4 && !v.isBufferGeometry && !v.isMaterial && !ArrayBuffer.isView(v)) walk(v, depth + 1);
                    }
                })(core.display && core.display.screen, 0);
                if (found) simpleRadarHud = found;
            }
            if (!simpleRadarHud) return;
            for (const component of [simpleRadarHud.systemname, simpleRadarHud.line]) {
                if (!component) continue;
                const mesh = Object.values(component).find(v => v && v.isMesh && v.material && v.geometry);
                if (mesh) mesh.visible = false;
            }
            const bg = simpleRadarHud.background, canvas = bg.canvas2, texture = bg.texture2;
            if (!canvas || !texture || !canvas.width || !canvas.height) return;
            if (simpleRadarTexture !== texture || simpleRadarVersion !== texture.version) {
                const ctx = canvas.getContext('2d'); if (!ctx) return;
                const edge = Math.ceil(canvas.width * 0.017);
                ctx.save(); ctx.setTransform(1,0,0,1,0,0);
                ctx.clearRect(0,0,edge,canvas.height); ctx.clearRect(canvas.width-edge,0,edge,canvas.height);
                ctx.strokeStyle = 'rgba(116,232,202,0.72)'; ctx.lineWidth = 2;
                const pad=3, cut=Math.round(canvas.width * 0.025), right=canvas.width-pad, bottom=canvas.height-pad;
                ctx.beginPath(); ctx.moveTo(pad+cut,pad); ctx.lineTo(right-cut,pad); ctx.lineTo(right,pad+cut);
                ctx.lineTo(right,bottom-cut); ctx.lineTo(right-cut,bottom); ctx.lineTo(pad+cut,bottom);
                ctx.lineTo(pad,bottom-cut); ctx.lineTo(pad,pad+cut); ctx.closePath(); ctx.stroke();
                ctx.restore(); texture.needsUpdate = true; simpleRadarTexture = texture; simpleRadarVersion = texture.version;
            }
        } catch (_) {}
    }

    function readSelf() {
        const core = resolveCore();
        if (!core) { coreRef = null; H = null; return null; }
        if (core !== coreRef || !H) { coreRef = core; H = resolveSelf(core); }
        if (!H || !H.status.alive) return null;
        const cam = H.cam;
        const halfH = cam.position.z * Math.tan(cam.fov * Math.PI / 360);
        const gid = H.status.id != null ? H.status.id : H.world && H.world.O1Ol1 && H.world.O1Ol1.status ? H.world.O1Ol1.status.id : undefined;
        if (Number.isInteger(gid) && gid >= 0 && gid <= 255) window.__squadOwnGid = gid;
        return {
            core, x: H.status.x, y: H.status.y, halfW: halfH * cam.aspect, halfH, size: H.size, gid,
            io: core.IO1I1 || H.size / 2,
            zoom: (core.mode && core.mode.radar_zoom) || 2
        };
    }

    function ensureCanvas() {
        if (cv && document.body.contains(cv)) return;
        cv = document.createElement("canvas");
        cv.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:9997";
        document.body.appendChild(cv);
        ctx = cv.getContext("2d");
        resize();
        addEventListener("resize", resize);
    }
    function resize() {
        if (!cv) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 3);
        cv.width = Math.round(innerWidth * dpr);
        cv.height = Math.round(innerHeight * dpr);
        cv.style.width = innerWidth + "px";
        cv.style.height = innerHeight + "px";
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const colorOf = (name) => COLORS[roles.get(name)] || COLORS.ally;

    function text(x, y, color, str, id) {
        ctx.font = "11px Play, Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(0,0,0,.8)";
        ctx.strokeText(str, x, y);
        const nameStyle = id ? window.__squadStyle.byId(id) : window.__squadStyle.byName(str);
        if (nameStyle && nameStyle.enabled) {
            ctx.font = 'bold 11px "' + nameStyle.font + '", sans-serif';
            const width = ctx.measureText(str).width;
            const gradient = ctx.createLinearGradient(x - width / 2, y, x + width / 2 || x + 1, y);
            gradient.addColorStop(0, nameStyle.color1); gradient.addColorStop(1, nameStyle.color2);
            ctx.fillStyle = gradient;
        } else ctx.fillStyle = color;
        ctx.fillText(str, x, y);
    }
    function dot(x, y, color, r, label) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 6.283);
        ctx.fill();
        if (label) text(x + 8, y + 4, color, label);
    }
    function arrow(x, y, ang, color, label, id) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-7, 6);
        ctx.lineTo(-7, -6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        if (label) text(x, y - 12, color, label, id);
    }
    // Opaque badge covers the native point when both positions coincide.
    function marker(x, y, color, ang, moving) {
        ctx.save();
        ctx.translate(x, y);
        ctx.shadowColor = color;
        ctx.shadowBlur = 7;
        ctx.fillStyle = "#071b18";
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.rotate(moving ? ang : -Math.PI / 2);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(4.5, 0);
        ctx.lineTo(-3, 3);
        ctx.lineTo(-1.5, 0);
        ctx.lineTo(-3, -3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
    const gameCanvas = () => Array.prototype.find.call(document.querySelectorAll("canvas"), (c) => c !== cv) || null;
    const wrap1 = (v) => ((v + 1) % 2 + 2) % 2 - 1;
    // Separate per-point mask; never changes the game's positions or sizes.
    let maskState = null, maskError = null, maskedPoints = 0;
    function updateNativeMask(node, packet, now) {
        try {
            maskedPoints = 0;
            if (!node || !node.geometry || !node.material) { maskError = "radar indisponible"; return; }
            const geo = node.geometry, mat = node.material;
            const shaderCode = mat.vertexShader || '';
            const pointExpression = shaderCode.match(/gl_PointSize\s*=\s*([A-Za-z_$][\w$]*)\s*\*\s*([A-Za-z_$][\w$]*)\s*;/);
            const pointVar = pointExpression && [pointExpression[1], pointExpression[2]].find(k => geo.getAttribute(k));
            const pos = geo.getAttribute('position'), type = geo.getAttribute('type'), size = pointVar && geo.getAttribute(pointVar);
            if (!pos || !type || !size) { maskError = 'attributs radar absents: ' + [!pos && 'position', !type && 'type', !size && 'taille'].filter(Boolean).join(', '); return; }
            if (typeof pos.constructor !== 'function') { maskError = 'constructeur de position absent'; return; }
            if (!maskState || maskState.geo !== geo || maskState.mat !== mat) {
                if (maskState) {
                    maskState.mat.vertexShader = maskState.shader; maskState.mat.needsUpdate = true;
                    maskState.geo.removeAttribute('allyVisibility');
                }
                const shader = mat.vertexShader;
                const statement = pointExpression && pointExpression[0];
                const opacityAssignment = pointVar && shader.match(new RegExp('opacity\\s*=\\s*clamp\\(\\s*' + pointVar + '\\s*,\\s*0(?:\\.0)?\\s*,\\s*1(?:\\.0)?\\s*\\)\\s*;'));
                if (typeof shader !== 'string' || !statement || !opacityAssignment) { maskState = null; maskError = "shader radar différent"; return; }
                const values = new Float32Array(pos.count); values.fill(1);
                const attr = new pos.constructor(values, 1);
                geo.addAttribute('allyVisibility', attr);
                mat.vertexShader = 'attribute float allyVisibility;\n' + shader.replace(statement, statement + '\n  gl_PointSize *= allyVisibility;').replace(opacityAssignment[0], opacityAssignment[0].replace(/;\s*$/, ' * allyVisibility;'));
                mat.needsUpdate = true;
                maskState = { geo, mat, shader, attr, values };
            }
            const wanted = new Set();
            if (packet) for (const a of allies.values()) {
                if (now - a.t > TTL || a.gid == null) continue;
                const f = packet[a.gid]; if (!f) continue;
                let match = -1, duplicate = false;
                for (let i = 0; i < pos.count; i++) {
                    if (size.getX(i) <= 0 || pos.getZ(i) !== 0 || ![1,2,3].includes(type.getX(i))) continue;
                    if (Math.abs(pos.getX(i)-f[0]) > 0.00001 || Math.abs(pos.getY(i)-f[1]) > 0.00001) continue;
                    if (match !== -1) { duplicate = true; break; } match = i;
                }
                if (match !== -1 && !duplicate) wanted.add(match);
            }
            maskedPoints = wanted.size; maskError = null;
            let changed = false;
            for (let i = 0; i < maskState.values.length; i++) {
                const value = wanted.has(i) ? 0 : 1;
                if (maskState.values[i] !== value) { maskState.values[i] = value; changed = true; }
            }
            if (changed) maskState.attr.needsUpdate = true;
        } catch (e) { maskError = String(e && e.message || e); }
    }

    function tick() {
        requestAnimationFrame(tick);
        if (!document.body) return;
        ensureCanvas();
        ctx.clearRect(0, 0, innerWidth, innerHeight);

        const now = Date.now();
        const dt = lastFrame ? Math.min(0.1, (now - lastFrame) / 1000) : 0.016;
        lastFrame = now;

        const self = readSelf();
        if (!self) return;
        const S = self.size;

        try { installHook(self.core); } catch (e) {}
        simplifyRadar(self.core, now);

        if (now - lastSend > SEND_MS && window.__sendAllyPos) {
            lastSend = now;
            window.__sendAllyPos({ x: self.x, y: self.y, gid: self.gid });
        }

        const wrapS = (v) => S > 0 ? v - S * Math.round(v / S) : v;
        for (const a of allies.values()) {
            const prevX = a.x, prevY = a.y;
            const point = samplePosition(a.samples, now - RADAR_BUFFER_MS, S);
            if (!point) continue;
            a.x = point.x; a.y = point.y;
            a.vx = dt > 0 ? wrapS(a.x - prevX) / dt : 0;
            a.vy = dt > 0 ? wrapS(a.y - prevY) / dt : 0;
        }

        const w = innerWidth, h = innerHeight, cx = w / 2, cy = h / 2;

        // the game's minimap: project exactly like the native radar
        const hd = findHud(self.core);
        let mp = null, gcv = null, gr = null, vv = null, mw = null;
        if (hd) {
            hd.node.updateMatrixWorld();
            mp = hd.node.material.uniforms.mypos.value;
            mw = hd.node.matrixWorld;
            vv = new hd.V();
            gcv = gameCanvas();
            if (gcv) gr = gcv.getBoundingClientRect();
        }
        const pkt = (window.__radarPkt && now - window.__radarPktT < 2000) ? window.__radarPkt : null;
        const pktT = window.__radarPktT || 0;
        if (pkt && pktT !== lastPktSeen) {
            if (lastPktSeen) { const gap = pktT - lastPktSeen; if (gap > 0 && gap < 2000) { nativeGaps.push(gap); if (nativeGaps.length > 8) nativeGaps.shift(); } }
            lastPktSeen = pktT;
            for (const a of allies.values()) {
                if (a.gid == null) continue;
                const f = pkt[a.gid]; if (!f) continue;
                if (!a.nsamples) a.nsamples = [];
                const l = a.nsamples[a.nsamples.length - 1];
                if (!l || l.t !== pktT) a.nsamples.push({ t: pktT, x: f[0], y: f[1] });
                while (a.nsamples.length > 2 && a.nsamples[1].t < now - RADAR_HISTORY_MS) a.nsamples.shift();
            }
        }
        const nativeBuf = Math.max(80, Math.min(600, (nativeGaps.length ? Math.max.apply(null, nativeGaps) : 150) * 1.15));
        // The game's radar updates may arrive less often than twice a second.
        // Mask only while the old coordinates still match a unique live buffer point.
        const maskPkt = window.__radarPkt && now - window.__radarPktT < TTL ? window.__radarPkt : null;
        if (hd) updateNativeMask(hd.node, maskPkt, now);

        for (const [id, a] of allies) {
            if (now - a.t > TTL) { allies.delete(id); continue; }
            const until = helpAlerts.get(id) || 0;
            if (until && now >= until) helpAlerts.delete(id);
            const color = now < until ? '#ff4141' : colorOf(a.name);

            let dx = a.x - self.x, dy = a.y - self.y;
            if (S) { dx -= S * Math.round(dx / S); dy -= S * Math.round(dy / S); }
            const nx = dx / self.halfW, ny = -dy / self.halfH;

            if (Math.abs(nx) > 1 || Math.abs(ny) > 1) {
                const k = 1 / Math.max(Math.abs(nx), Math.abs(ny));
                const ex = nx * k, ey = ny * k;
                arrow(cx + ex * (cx - EDGE), cy + ey * (cy - EDGE), Math.atan2(ey, ex), color, a.name, id);
            }

            // Minimap: follow the fresh native radar position (zero network delay),
            // smoothed by interpolating its samples so the marker never freezes then jumps.
            if (hd && gr && mp) {
                let anx, any;
                const ns = a.nsamples;
                if (ns && ns.length >= 2 && now - ns[ns.length - 1].t < 1200) {
                    const np = nativeAt(ns, now - nativeBuf);
                    anx = np.x; any = np.y;
                } else {
                    anx = a.x / self.io; any = a.y / self.io;
                }
                let lx = Math.max(-MAP_CLAMP, Math.min(MAP_CLAMP, wrap1(anx - mp.x) * self.zoom));
                let ly = Math.max(-MAP_CLAMP, Math.min(MAP_CLAMP, wrap1(any - mp.y) * self.zoom));
                vv.set(lx, ly, 0).applyMatrix4(mw);
                const px = gr.left + vv.x * gr.width / gcv.width;
                const py = gr.top + vv.y * gr.height / gcv.height;
                marker(px, py, color, Math.atan2(-a.vy, a.vx), Math.hypot(a.vx, a.vy) > MOVE_MIN);
            }
        }
    }

    // Background tabs can pause animation frames; send the latest available
    // game position separately. Browsers may still throttle background timers.
    setInterval(() => {
        if (!document.hidden || !window.__sendAllyPos) return;
        try {
            const self = readSelf();
            if (self) window.__sendAllyPos({ x: self.x, y: self.y, gid: self.gid });
        } catch (_) {}
    }, 1000);
    function diagnostics() {
        let self = null; try { self = readSelf(); } catch (_) {}
        const packetAgeMs = window.__radarPktT ? Date.now() - window.__radarPktT : null;
        const packet = packetAgeMs !== null && packetAgeMs < 2000 ? window.__radarPkt : null;
        let nativeMatches = 0, withId = 0;
        for (const a of allies.values()) if (a.gid != null) { withId++; if (packet && packet[a.gid]) nativeMatches++; }
        return { allies: allies.size, alliesWithGameId: withId, nativeRadarHookInstalled: !!hooked,
            currentCoreMatchesHook: !!(self && hookCore === self.core), ownGameIdAvailable: !!(self && Number.isInteger(self.gid)),
            nativeMaskInstalled: !!maskState, nativePointsMasked: maskedPoints, nativeMaskError: maskError,
            normalRadarHookInstalled: !!window.__radarNormalHookInstalled, nativePacketSource: window.__radarPktSource || null,
            maskPacketAgeLimitMs: TTL, nativePacketAgeMs: packetAgeMs, nativePacketPlayers: packet ? Object.keys(packet).length : 0,
            alliesMatchedToNativeRadar: nativeMatches, pageHidden: document.hidden };
    }
    window.AllyRadar = { report, drop, tag, help, diagnostics };
    requestAnimationFrame(tick);
})();

})();
