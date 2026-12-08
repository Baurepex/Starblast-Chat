// ==UserScript==
// @name         Anon Client (geordnet)
// @namespace    Anonymous
// @version      1.2
// @description  Have fun
// @author       Xixioso, Hiraeth
// @license
// @match        https://starblast.io/*
// @run-at       document-start
// @grant        none
// ==/UserScript==
/* ════════════════════════════════════════════════════════════════════
 * INHALT  (automatisch von build.js erzeugt – bitte nicht von Hand ändern;
 *          Änderungen gehören in die Dateien in src/)
 * Zum Springen: nach  BLOCK: <Name>  suchen.
 *
 *     56  Spiel-Seite patchen                                 01_bootstrap/page-patch.js
 *    104  Self-Tag                                            01_bootstrap/self-tag.js
 *    184  Namensstile (Farbe, Glow, Schrift)                  02_name-styles/name-styles.js
 *    315  Kern (Log/Debug)                                    03_anonymous-panel/core.js
 *    338  Spezielle ECP-Keys                                  03_anonymous-panel/ecp-keys.js
 *    402  Namens-Markierung (unsichtbare Zeichen)             03_anonymous-panel/markers.js
 *    532  Eigener Name (Farbe/Glow-Einstellung)               03_anonymous-panel/own-name.js
 *    607  Schiffs-Presets                                     03_anonymous-panel/presets.js
 *   1044  Spieler-Erkennung                                   03_anonymous-panel/players.js
 *   1354  Namen einfärben (Canvas-Hook)                       03_anonymous-panel/canvas-names.js
 *   1535  WebSocket-Hook                                      03_anonymous-panel/websocket-hook.js
 *   1744  Panel-Gerüst (ANONYMOUS-Button, Tabs, CSS)          03_anonymous-panel/panel-ui.js
 *   2067  Survival-Timer am Button                            03_anonymous-panel/survival-timer.js
 *   2137  Start (alles zusammenschalten)                      03_anonymous-panel/startup.js
 *   2206  Spiel-Theme (Menü-Stil, Logo, Store)                04_game-theme/game-theme.js
 *   2567  Foxie-Canvas-Skin                                   05_foxie-skin/canvas-skin.js
 *   2861  Chat-Kern (Konstanten, State, Storage)              06_chat/chat-core.js
 *   2950  Chat-Einstellungen (Daten)                          06_chat/chat-settings.js
 *   3055  Nachrichten anzeigen                                06_chat/chat-messages.js
 *   3128  Squad-Alerts                                        06_chat/squad-alerts.js
 *   3171  Server-Verbindung (Socket.IO)                       06_chat/server-connection.js
 *   3429  Chatbox (UI + Eingabe)                              06_chat/chatbox.js
 *   3689  Chatbox-Position/Größe                              06_chat/chat-layout.js
 *   3837  Einstellungsfenster (/settings)                     06_chat/settings-window.js
 *   4719  Menü-Hintergrund (Falling Code)                     06_chat/wallpaper.js
 *   5180  Chat-Start/Stop + Menü-Eintrag                      06_chat/chat-start.js
 *   5312  Ally-Radar                                          07_ally-radar/radar.js
 *   5879  Inventar + Weapon-Store (Auto-Buy, Gems verkaufen, Shift = alles löschen + Skills kaufen)08_inventory/inventory.js
 *   6414  Gem-Farbe (gemcol)                                  09_gemcol/gemcol.js
 *
 * Hinweis: Kommentare im Code, die „Modul 1/2/3/4/5“ nennen, meinen:
 *   Modul 1 = 03_anonymous-panel   Modul 2 = 06_chat
 *   Modul 3 = 07_ally-radar        Modul 4 = 08_inventory
 *   Modul 5 = 09_gemcol
 * ════════════════════════════════════════════════════════════════════ */

(async function () {

    // ╔══════════════════════════════════════════════════════════════════════
    // ║ BLOCK: Spiel-Seite patchen
    // ║ Datei: 01_bootstrap/page-patch.js    Bereich: Start
    // ║ Lädt starblast.io selbst, patcht den Spielcode (Store-Farben, Kleinschreibung, leere ECPs) und schreibt die Seite neu.
    // ╚══════════════════════════════════════════════════════════════════════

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

    // ╔══════════════════════════════════════════════════════════════════════
    // ║ BLOCK: Self-Tag
    // ║ Datei: 01_bootstrap/self-tag.js    Bereich: Start
    // ║ Markiert das eigene Schiff im Spiel (injectSelfTag).
    // ╚══════════════════════════════════════════════════════════════════════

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

    // ╔══════════════════════════════════════════════════════════════════════
    // ║ BLOCK: Namensstile (Farbe, Glow, Schrift)
    // ║ Datei: 02_name-styles/name-styles.js    Bereich: Start
    // ║ window.__squadStyle: speichert, validiert und zeichnet Namensstile (eigene + die anderer Client-Nutzer).
    // ║
    // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
    // ║   setzt:  window.__squadStyle
    // ╚══════════════════════════════════════════════════════════════════════

    // Cosmetic styles are local to the client and shared only through the verified chat.
    window.__squadStyle = (() => {
        const key = 'squadNameStyle1';
        const googleFonts = ['Exo 2','Orbitron','Bebas Neue','Press Start 2P','Monoton','Faster One','Bungee Shade','Rubik Glitch','Cinzel','Righteous','Nosifer','Black Ops One','Creepster','Butcherman','Pirata One','UnifrakturCook','Metal Mania','Great Vibes','Sacramento','Dancing Script','Pacifico','Lobster','Bangers','Luckiest Guy','Fredoka One','Permanent Marker','Wallpoet','Aldrich','Jura','Zen Dots','Tilt Warp','Rubik Wet Paint','Rubik Iso','Rubik Spray Paint','Rubik Vinyl','Bungee Inline','Bungee Spice','Fascinate','Frijole','Trade Winds'];
        const fonts = ['Arial','Georgia','Verdana','Courier New','Trebuchet MS','Impact', ...googleFonts];
        // Resolves once the font's stylesheet is in (or failed / timed out), never rejects.
        const fontPromises = new Map();
        function loadFont(font) {
            if (!googleFonts.includes(font)) return Promise.resolve();
            if (fontPromises.has(font)) return fontPromises.get(font);
            const promise = new Promise(resolve => {
                const link = document.createElement('link'); link.rel = 'stylesheet';
                const weight = font === 'UnifrakturCook' ? ':wght@700' : '';
                link.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(font).replace(/%20/g, '+') + weight + '&display=swap';
                link.onload = () => resolve();
                link.onerror = () => resolve();
                (document.head || document.documentElement).appendChild(link);
                setTimeout(resolve, 8000);
            });
            fontPromises.set(font, promise);
            return promise;
        }
        // Resolves when the font can really be drawn on a canvas (stylesheet loaded AND font file fetched).
        function fontReady(font) {
            return loadFont(font)
                .then(() => (document.fonts && document.fonts.load ? document.fonts.load('bold 16px "' + font + '"') : null))
                .catch(() => {});
        }
        const HEX6 = /^#[0-9a-fA-F]{6}$/;
        const defaults = { enabled: false, color1: '#60fbc7', color2: '#66ccff', font: 'Arial', angle: 0, glow: 22, glowColor: '#60fbc7', outline: false };
        // Validates every field. The font 'game' (= keep the game's own font) is only accepted for styles
        // received from other players: it is how a plain colour + glow name is shared.
        function clean(raw, remoteStyle) {
            const r = raw && typeof raw === 'object' ? raw : {};
            const angle = Number(r.angle), glow = Number(r.glow);
            return {
                enabled: r.enabled === true,
                color1: HEX6.test(r.color1) ? r.color1 : defaults.color1,
                color2: HEX6.test(r.color2) ? r.color2 : defaults.color2,
                font: fonts.includes(r.font) || (remoteStyle && r.font === 'game') ? r.font : defaults.font,
                angle: Number.isFinite(angle) ? ((Math.round(angle) % 360) + 360) % 360 : defaults.angle,
                glow: Number.isFinite(glow) ? Math.min(30, Math.max(0, Math.round(glow))) : defaults.glow,
                glowColor: HEX6.test(r.glowColor) ? r.glowColor : (HEX6.test(r.color1) ? r.color1 : defaults.glowColor),
                outline: r.outline === true
            };
        }
        const remote = new Map();
        let cachedStyle = null;
        function read() {
            if (cachedStyle) return cachedStyle;
            try { cachedStyle = clean(JSON.parse(localStorage.getItem(key) || '{}')); }
            catch (_) { cachedStyle = clean({}); }
            return cachedStyle;
        }
        function save(value) {
            const v = clean(value);
            localStorage.setItem(key, JSON.stringify(v));
            cachedStyle = v;
            loadFont(v.font);
            window.dispatchEvent(new Event('squad-style-changed'));
        }
        window.addEventListener('storage', event => { if (event.key === key) cachedStyle = null; });
        function set(data) {
            if (data && typeof data.id === 'string' && typeof data.name === 'string' && data.style && typeof data.style === 'object') {
                const style = clean(data.style, true);
                remote.set(data.id, { ...data, style });
                loadFont(style.font);
            }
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
        // Chat / DOM names: CSS gradient (CSS angle = canvas angle + 90deg), glow + outline via drop-shadow.
        function applyElement(element, style) {
            if (!element || !style || !style.enabled) return;
            if (style.font !== 'game') element.style.fontFamily = '"' + style.font + '", sans-serif';
            element.style.backgroundImage = `linear-gradient(${(Number(style.angle) || 0) + 90}deg, ${style.color1}, ${style.color2})`;
            element.style.backgroundClip = 'text';
            element.style.webkitBackgroundClip = 'text';
            element.style.color = 'transparent';
            const parts = [];
            if (style.glow > 0) parts.push('drop-shadow(0 0 ' + Math.max(1, style.glow / 4) + 'px ' + style.glowColor + ')');
            if (style.outline) parts.push('drop-shadow(0 0 1px rgba(0,0,0,.9))');
            element.style.filter = parts.join(' ');
        }
        // Gradient across the real text box at the chosen angle (0 = left to right, 90 = top to bottom).
        function textFill(ctx, x, y, width, height, align, style) {
            const w = Math.max(width, 1), h = Math.max(height, 1);
            const startX = align === 'center' ? x - w / 2 : align === 'right' || align === 'end' ? x - w : x;
            const base = ctx.textBaseline;
            const cy = base === 'middle' ? y
            : base === 'top' || base === 'hanging' ? y + h / 2
            : base === 'bottom' || base === 'ideographic' ? y - h / 2
            : y - h * 0.35;
            const cx = startX + w / 2;
            const rad = (Number.isFinite(style.angle) ? style.angle : 0) * Math.PI / 180;
            const dx = Math.cos(rad), dy = Math.sin(rad);
            const half = Math.max(0.5, (Math.abs(w * dx) + Math.abs(h * dy)) / 2);
            const gradient = ctx.createLinearGradient(cx - dx * half, cy - dy * half, cx + dx * half, cy + dy * half);
            gradient.addColorStop(0, style.color1); gradient.addColorStop(1, style.color2);
            return gradient;
        }
        loadFont(read().font);
        return {
            read, save, clean, set, get, byName, byId, applyElement, loadFont, fontReady, fonts, textFill,
            drop: id => remote.delete(id), clear: () => remote.clear(),
            // Debug: in the browser console type  __squadStyle.dump()  to see which styles arrived from other players.
            dump: () => [...remote.values()]
        };
    })();

    // ▓▓▓ BEREICH: Anonymous-Panel (eigener Scope) ▓▓▓
    (function () {

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Kern (Log/Debug)
        // ║ Datei: 03_anonymous-panel/core.js    Bereich: Anonymous-Panel
        // ║ Allererste Zeilen des Bereichs: use strict, TAG, DEBUG-Schalter, log() und debug().
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   DEBUG  ← canvas-names.js, websocket-hook.js
        // ║   TAG  ← presets.js, startup.js
        // ║   debug  ← ecp-keys.js, players.js, canvas-names.js, websocket-hook.js, startup.js
        // ║   log  ← presets.js, canvas-names.js, websocket-hook.js, panel-ui.js, startup.js
        // ╚══════════════════════════════════════════════════════════════════════

        "use strict";


        const TAG = "[SB PRESETS]";

        /** true = verbose console output (packets, drawn texts). */
        const DEBUG = false;

        const log = (...args) => console.log(TAG, ...args);
        const debug = (...args) => DEBUG && console.log(TAG, ...args);

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Spezielle ECP-Keys
        // ║ Datei: 03_anonymous-panel/ecp-keys.js    Bereich: Anonymous-Panel
        // ║ Holt vom Server spezielle ECP-Keys und wählt passend zum Badge den richtigen Key.
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   core.js: debug
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   findSpecialKey  ← websocket-hook.js
        // ║   refreshSpecialKeys  ← startup.js
        // ╚══════════════════════════════════════════════════════════════════════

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

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Namens-Markierung (unsichtbare Zeichen)
        // ║ Datei: 03_anonymous-panel/markers.js    Bereich: Anonymous-Panel
        // ║ Erkennt andere Script-Nutzer: Marker im Join-Paket senden, eingehende Namen mit unsichtbaren Zeichen markieren.
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   own-name.js: cfg
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   DUP  ← canvas-names.js
        // ║   MARK  ← canvas-names.js
        // ║   MARKER_KEY  ← players.js, websocket-hook.js
        // ║   MARKER_VALUE  ← players.js, websocket-hook.js
        // ║   OTHER_COLOR  ← canvas-names.js, players.js
        // ║   OTHER_GLOW  ← canvas-names.js, players.js
        // ║   OWN  ← canvas-names.js
        // ║   RANK_PREFIX_RE  ← canvas-names.js
        // ║   idFromText  ← canvas-names.js
        // ║   markerAttached  ← websocket-hook.js, players.js
        // ║   myJoinName  ← canvas-names.js, websocket-hook.js
        // ║   stripMarks  ← players.js, canvas-names.js
        // ║   wrapEvent  ← websocket-hook.js
        // ╚══════════════════════════════════════════════════════════════════════

        // Script marker (detection of other script users)
        const MARKER_KEY = "sbp";
        const MARKER_VALUE = 1;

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

        // Default look of other client users that have not shared a name style.
        const OTHER_COLOR = "#ffffff";
        const OTHER_GLOW = 22;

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

        let myJoinName = null;       // own name from the join packet
        let markerAttached = false;  // was the marker actually sent along?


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
                d.player_name = MARK + (d.id == null ? '' : idMark(Number(d.id))) + d.player_name;

                return JSON.stringify(pkt);
            } catch (_) {
                return text;
            }
        }

        function wrapEvent(e) {
            if (!e || typeof e.data !== "string") return e;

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

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Eigener Name (Farbe/Glow-Einstellung)
        // ║ Datei: 03_anonymous-panel/own-name.js    Bereich: Anonymous-Panel
        // ║ Einstellungen für den eigenen Namen (cfg) + window.__anonNames als Brücke zum Einstellungsfenster.
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   players.js: renderPlayers
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   cfg  ← markers.js, canvas-names.js, websocket-hook.js, players.js
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   setzt:  window.__anonNames
        // ╚══════════════════════════════════════════════════════════════════════

        const CFG_KEY = "sbNameCfg2";


        const cfg = {
            markerEnabled: true,       // send script marker to others
            colorSelf: true,           // color own name
            colorSelfColor: "#60fbc7", // color of own name
            glowSelfSize: 22           // glow of own name (0 = off)
        };

        function loadCfg() {
            try {
                const saved = JSON.parse(localStorage.getItem(CFG_KEY));
                if (!saved || typeof saved !== "object") return;

                if (typeof saved.markerEnabled === "boolean") {
                    cfg.markerEnabled = saved.markerEnabled;
                }
                cfg.colorSelf = saved.colorSelf !== false;
                const clampGlow = v => Math.min(30, Math.max(0, Math.round(v)));

                if (typeof saved.glowSelfSize === "number") {
                    cfg.glowSelfSize = clampGlow(saved.glowSelfSize);
                } else if (saved.glowEnabled === false) {
                    cfg.glowSelfSize = 0;
                } else if (typeof saved.glowSize === "number") {
                    cfg.glowSelfSize = clampGlow(saved.glowSize);
                }

                // Old versions only had one shared color.
                if (typeof saved.colorSelfColor === "string") {
                    cfg.colorSelfColor = saved.colorSelfColor;
                } else if (typeof saved.color === "string") {
                    cfg.colorSelfColor = saved.color;
                }
            } catch (_) {}
        }

        function saveCfg() {
            try {
                localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
            } catch (_) {}
        }

        loadCfg();

        // Bridge for the settings window: one place for own-name colour, glow and the script marker.
        window.__anonNames = {
            get: () => ({ color: cfg.colorSelfColor, glow: cfg.glowSelfSize, enabled: cfg.colorSelf, marker: cfg.markerEnabled }),
            set: patch => {
                if (!patch || typeof patch !== "object") return;
                if (typeof patch.color === "string" && /^#[0-9a-fA-F]{6}$/.test(patch.color)) cfg.colorSelfColor = patch.color;
                if (Number.isFinite(patch.glow)) cfg.glowSelfSize = Math.min(30, Math.max(0, Math.round(patch.glow)));
                if (typeof patch.enabled === "boolean") cfg.colorSelf = patch.enabled;
                if (typeof patch.marker === "boolean") cfg.markerEnabled = patch.marker;
                saveCfg();
                renderPlayers();
            }
        };

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Schiffs-Presets
        // ║ Datei: 03_anonymous-panel/presets.js    Bereich: Anonymous-Panel
        // ║ Presets speichern/laden/löschen/exportieren/importieren, Nickname-Handling und der „Presets“-Tab im Panel.
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   core.js: TAG, log
        // ║   panel-ui.js: createButton, createCheckbox, createSection, el
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   applyPendingNick  ← startup.js
        // ║   buildPresetsPane  ← panel-ui.js
        // ║   createPresetFromPlayer  ← players.js
        // ║   nickBox  ← players.js
        // ║   renderPresets  ← panel-ui.js, startup.js
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   nutzt:  window.__syncPresets, window.__sharedPresetItems
        // ╚══════════════════════════════════════════════════════════════════════

        // Game settings that are stored in presets
        const GAME_KEYS = ["badge", "finish", "laser", "lastNickname", "shipColor"];

        const STORE_KEY = "sbShipPresets";
        const PENDING_NICK_KEY = "sbPendingNick";

        const NICK_SELECTOR =
              'input[data-translate-placeholder="Your commander name"]';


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

        let presetList = null;
        let nameInput = null;
        let nickBox = null;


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

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Spieler-Erkennung
        // ║ Datei: 03_anonymous-panel/players.js    Bereich: Anonymous-Panel
        // ║ Liest player_name-Pakete, merkt sich erkannte Spieler und zeigt sie im „Players“-Tab.
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   core.js: debug
        // ║   markers.js: MARKER_KEY, MARKER_VALUE, OTHER_COLOR, OTHER_GLOW, markerAttached, stripMarks
        // ║   own-name.js: cfg
        // ║   websocket-hook.js: websocketCount
        // ║   presets.js: createPresetFromPlayer, nickBox
        // ║   panel-ui.js: activeTab, createButton, el, isPanelOpen
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   buildPlayersPane  ← panel-ui.js
        // ║   handlePlayerText  ← websocket-hook.js
        // ║   renderPlayers  ← panel-ui.js, own-name.js
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   nutzt:  window.__squadOwnGid, window.__squadStyle
        // ╚══════════════════════════════════════════════════════════════════════

        const detectedPlayers = new Map();
        let playerPacketCount = 0;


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

        function handlePlayerText(text) {
            // Early filter against normal Starblast traffic.
            if (!text.includes('"name":"player_name"')) return;

            try {
                processPlayerPacket(JSON.parse(text));
            } catch (_) {
                debug("Could not parse player_name packet:", text);
            }
        }

        let playerList = null;
        let stats = null;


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
                : OTHER_COLOR;

                if (color) {
                    name.style.color = color;

                    const g = isSelf ? cfg.glowSelfSize : OTHER_GLOW;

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

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Namen einfärben (Canvas-Hook)
        // ║ Datei: 03_anonymous-panel/canvas-names.js    Bereich: Anonymous-Panel
        // ║ Hängt sich ins Canvas-Zeichnen und färbt/glüht Namen von Script-Nutzern und den eigenen Namen.
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   core.js: DEBUG, debug, log
        // ║   markers.js: DUP, MARK, OTHER_COLOR, OTHER_GLOW, OWN, RANK_PREFIX_RE, idFromText, myJoinName, stripMarks
        // ║   own-name.js: cfg
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   installCanvasHook  ← startup.js
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   nutzt:  window.__squadOwnGid, window.__squadStyle
        // ╚══════════════════════════════════════════════════════════════════════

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

            // Runs for every drawn text -> keep the work to a minimum.
            proto.fillText = function (text, ...rest) {
                if (typeof text !== "string") {
                    return origFill.call(this, text, ...rest);
                }

                // The settings preview draws its own (unsaved) style: never restyle it.
                if (this.canvas && this.canvas.__anonPreview) {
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
                    if (markerIsSelf) {
                        if (cfg.colorSelf) {
                            color = cfg.colorSelfColor;
                            glow = cfg.glowSelfSize;
                        }
                    } else {
                        // Other client user without a shared style: white with glow.
                        color = OTHER_COLOR;
                        glow = OTHER_GLOW;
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

                const own = markerIsSelf || text.includes(OWN) || (!text.includes(MARK) && !text.includes(DUP) && isOwnName(text));
                const rank = out.match(/^(\d+\.\s)(.*)$/);
                const name = rank ? rank[2] : out;
                const style = (text.includes(MARK) || own) ? window.__squadStyle.get(idFromText(text), name, own) : null;
                if (style && style.enabled) {
                    this.save();
                    try {
                        const x = Number(rest[0]) || 0, y = Number(rest[1]) || 0;
                        const px = (this.font.match(/[\d.]+(?:px|pt)/) || ['14px'])[0];
                        // Font 'game' = a shared plain colour + glow name: keep the game's own font.
                        if (style.font !== 'game') this.font = 'bold ' + px + ' "' + style.font + '", sans-serif';
                        const textWidth = origMeasure.call(this, out).width;
                        this.fillStyle = window.__squadStyle.textFill(this, x, y, textWidth, parseFloat(px) || 14, this.textAlign, style);
                        if (style.outline) {
                            this.shadowBlur = 0; this.lineJoin = 'round'; this.lineWidth = 3; this.strokeStyle = 'rgba(0,0,0,.6)';
                            origStroke.call(this, out, ...rest);
                        }
                        // Own name uses the local glow setting, others the glow they shared.
                        this.shadowColor = style.glowColor;
                        this.shadowBlur = own ? glow : style.glow;
                        return origFill.call(this, out, ...rest);
                    } finally { this.restore(); }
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

            const withStyleFont = original => function (text, ...rest) {
                if (typeof text !== 'string') return original.call(this, text, ...rest);
                // The settings preview draws its own (unsaved) style: never restyle it.
                if (this.canvas && this.canvas.__anonPreview) return original.call(this, text, ...rest);
                const out = stripMarks(text), rank = out.match(/^(\d+\.\s)(.*)$/);
                const gid = idFromText(text);
                const own = (gid !== null && Number.isInteger(window.__squadOwnGid) && gid === window.__squadOwnGid) || text.includes(OWN) || (!text.includes(MARK) && !text.includes(DUP) && isOwnName(text));
                const style = (text.includes(MARK) || own) && window.__squadStyle.get(idFromText(text), rank ? rank[2] : out, own);
                if (!style || !style.enabled || style.font === 'game') return original.call(this, out, ...rest);
                const font = this.font, px = (font.match(/[\d.]+(?:px|pt)/) || ['14px'])[0];
                try { this.font = 'bold ' + px + ' "' + style.font + '", sans-serif'; return original.call(this, out, ...rest); }
                finally { this.font = font; }
            };
            proto.strokeText = withStyleFont(origStroke);
            proto.measureText = withStyleFont(origMeasure);

            Object.defineProperty(proto, "__sbColorHook", { value: true });

            log("Canvas hook active");
        }

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: WebSocket-Hook
        // ║ Datei: 03_anonymous-panel/websocket-hook.js    Bereich: Anonymous-Panel
        // ║ Klinkt sich in die Spiel-WebSockets ein: ausgehende Join-Pakete anpassen, eingehende Pakete mitlesen/umschreiben.
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   core.js: DEBUG, debug, log
        // ║   markers.js: MARKER_KEY, MARKER_VALUE, markerAttached, myJoinName, wrapEvent
        // ║   ecp-keys.js: findSpecialKey
        // ║   own-name.js: cfg
        // ║   players.js: handlePlayerText
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   installWebSocketHook  ← startup.js
        // ║   websocketCount  ← players.js
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   setzt:  window.__squadOwnGid, window.__squadGameName
        // ║   nutzt:  window.__anonInv
        // ╚══════════════════════════════════════════════════════════════════════

        let websocketCount = 0;
        let sentLogged = 0;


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
            // Inventory module: remember the game socket
            if (window.__anonInv) window.__anonInv.setSocket(ws);

            // Outgoing packets
            const origSend = ws.send.bind(ws);

            ws.send = function (data) {
                if (window.__anonInv) window.__anonInv.setSocket(ws);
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

        function processWebSocketMessage(data) {
            // Binary packets carry the inventory (Weapon Store module).
            if (typeof data !== "string" && window.__anonInv) window.__anonInv.handle(data);

            if (typeof data === "string") {
                handlePlayerText(data);
                return;
            }

            // In case Starblast ever uses Blob.
            if (typeof Blob !== "undefined" && data instanceof Blob) {
                data.text().then(handlePlayerText).catch(() => {});
            }
        }

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Panel-Gerüst (ANONYMOUS-Button, Tabs, CSS)
        // ║ Datei: 03_anonymous-panel/panel-ui.js    Bereich: Anonymous-Panel
        // ║ DOM-Helfer, Panel-CSS, Tab-Leiste, buildUI und renderAll. Die Inhalte der Tabs kommen aus presets.js / players.js.
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   core.js: log
        // ║   presets.js: buildPresetsPane, renderPresets
        // ║   players.js: buildPlayersPane, renderPlayers
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   activeTab  ← players.js
        // ║   buildUI  ← startup.js
        // ║   createButton  ← presets.js, players.js
        // ║   createCheckbox  ← presets.js
        // ║   createSection  ← presets.js
        // ║   el  ← presets.js, players.js
        // ║   isPanelOpen  ← players.js
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   nutzt:  window.__openAnonSettings
        // ╚══════════════════════════════════════════════════════════════════════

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


        // The third tab ("Settings") has no pane of its own: it opens the /settings window.
        const TABS = [
            ["presets", "Presets"],
            ["players", "Players"],
            ["settings", "Settings"]
        ];

        let root = null;
        let panel = null;

        let panes = {};
        let tabButtons = {};
        let activeTab = "presets";

        const isPanelOpen = () => !!panel && panel.style.display !== "none";

        function selectTab(id) {
            if (!panes[id]) return;

            activeTab = id;

            for (const key of Object.keys(panes)) {
                panes[key].style.display = key === id ? "block" : "none";
                tabButtons[key].classList.toggle("active", key === id);
            }

            if (id === "players") renderPlayers();
        }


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
                players: buildPlayersPane
            };

            const tabs = el("div", "", { className: "sbp-tabs" });

            panes = {};
            tabButtons = {};

            for (const [id, label] of TABS) {
                if (!builders[id]) {
                    // "Settings": close this panel and open the /settings window.
                    tabButtons[id] = el("button", "", {
                        className: "sbp-tab",
                        textContent: label,
                        onclick: () => {
                            panel.style.display = "none";
                            if (window.__openAnonSettings) window.__openAnonSettings();
                        }
                    });

                    tabs.append(tabButtons[id]);
                    continue;
                }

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

        function renderAll() {
            renderPresets();
            renderPlayers();
        }

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Survival-Timer am Button
        // ║ Datei: 03_anonymous-panel/survival-timer.js    Bereich: Anonymous-Panel
        // ║ Zeigt Countdown/Laufzeit der Survival-Runde auf dem ANONYMOUS-Button.
        // ╚══════════════════════════════════════════════════════════════════════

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
                    // Countdown until survival starts: light mint
                    btn.style.color = "#d9fff3";
                    btn.style.borderColor = "rgba(99,216,174,.35)";
                    btn.style.textShadow = "";
                } else {
                    // Survival is running: reddish with a slight glow
                    btn.style.color = "#ff5a5a";
                    btn.style.borderColor = "rgba(255,90,90,.7)";
                    btn.style.textShadow = "0 0 6px rgba(255,90,90,.55)";
                }
            }

            setInterval(update, 250);
        })();

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Start (alles zusammenschalten)
        // ║ Datei: 03_anonymous-panel/startup.js    Bereich: Anonymous-Panel
        // ║ ensureInstalled/start: installiert Hooks + UI, wiederholt das regelmäßig; Code-Injector-Anbindung.
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   core.js: TAG, debug, log
        // ║   ecp-keys.js: refreshSpecialKeys
        // ║   presets.js: applyPendingNick, renderPresets
        // ║   canvas-names.js: installCanvasHook
        // ║   websocket-hook.js: installWebSocketHook
        // ║   panel-ui.js: buildUI
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   setzt:  window.sbCodeRunners
        // ╚══════════════════════════════════════════════════════════════════════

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

    // ▓▓▓ BEREICH: Spiel-Theme (eigener Scope) ▓▓▓
    // The game's drawing method names are minified; match the drawing operations
    // on known UI classes instead of relying on a particular obfuscated name.
    (function installAnonymousGameTheme() {

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Spiel-Theme (Menü-Stil, Logo, Store)
        // ║ Datei: 04_game-theme/game-theme.js    Bereich: Spiel-Theme
        // ║ Menü-Design, Logo-Animation und Dekoration des Weapon-Stores (installAnonymousGameTheme).
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   nutzt:  window.__openAnonSettings
        // ╚══════════════════════════════════════════════════════════════════════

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
            .bottom-left {display:none!important;}
            #training {display:none!important;}
            i.sbg-info, i.sbg-twitter {display:none!important;}

            /* Anonymous-Maske statt Facebook-Symbol */
            i.sbg-facebook {display:inline-flex!important;align-items:center!important;justify-content:center!important;vertical-align:top!important;position:relative!important;}
            i.sbg-facebook > span {display:none!important;}
            i.sbg-facebook::after {content:none!important;}
            i.sbg-facebook::before {content:""!important;display:block!important;width:1.3em;height:1.45em;margin:0!important;
                background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 36' fill='none' stroke='%23bfffe8' stroke-width='1.1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M16 2C8 2 4 7 4 14c0 4 1.500 7 3.500 10C9.500 28 12.500 33 16 34c3.500-1 6.500-6 8.500-10 2-3 3.500-6 3.500-10C28 7 24 2 16 2z' fill='%23bfffe8' fill-opacity='.07'/%3E%3Cpath d='M6.500 11Q11 5.500 14.500 10.500M25.500 11Q21 5.500 17.500 10.500'/%3E%3Cpath d='M8 13.200Q11 11.500 14 13.600Q11 15.200 8 13.200zM24 13.200Q21 11.500 18 13.600Q21 15.200 24 13.200z' fill='%231fd39b' stroke='%231fd39b'/%3E%3Cellipse cx='8.500' cy='18.500' rx='2.200' ry='1.500' fill='%231fd39b' fill-opacity='.35' stroke='none'/%3E%3Cellipse cx='23.500' cy='18.500' rx='2.200' ry='1.500' fill='%231fd39b' fill-opacity='.35' stroke='none'/%3E%3Cpath d='M15 18.500Q16 19.500 17 18.500'/%3E%3Cpath d='M16 21Q11 20 8 23Q6.500 24.500 5.500 22Q8 25.500 12 24.500Q15 24 16 22.800Q17 24 20 24.500Q24 25.500 26.500 22Q25.500 24.500 24 23Q21 20 16 21z' fill='%231fd39b' fill-opacity='.55' stroke='%231fd39b'/%3E%3Cpath d='M11 27Q16 29.500 21 27'/%3E%3Cpath d='M14.200 29.800Q16 28.800 17.800 29.800L16 33.400z' fill='%231fd39b' stroke='%231fd39b'/%3E%3C/svg%3E") center/contain no-repeat!important;
                filter:drop-shadow(0 0 3px rgba(31,211,155,.75)) drop-shadow(0 0 9px rgba(31,211,155,.35));
                transition:filter .2s,transform .2s;}
            i.sbg-facebook:hover::before {filter:drop-shadow(0 0 5px #6ff0c6) drop-shadow(0 0 14px rgba(31,211,155,.7)) brightness(1.25);transform:scale(1.1);}

            ::selection {background:rgba(31,211,155,.35)!important;color:#eafff8!important;}
            ::-webkit-scrollbar {width:10px!important;height:10px!important;}
            ::-webkit-scrollbar-track {background:rgba(5,15,18,.6)!important;}
            ::-webkit-scrollbar-thumb {background:rgba(103,226,190,.4)!important;border-radius:5px!important;}
            ::-webkit-scrollbar-thumb:hover {background:rgba(103,226,190,.65)!important;}
            .gameloader {color:#d9fff1!important;}
            .gameloader .gameloaderwrapper {background:rgba(5,22,24,.8)!important;border:1px solid rgba(103,226,190,.48)!important;border-radius:9px!important;box-shadow:0 5px 18px rgba(0,0,0,.45), inset 0 1px rgba(214,255,241,.08)!important;overflow:hidden!important;}
            .gameloader .loaderprogress {background:linear-gradient(90deg,#126a57,#1fd39b)!important;box-shadow:0 0 10px rgba(31,211,155,.6)!important;}
            .gameloader .textprogress {color:#b8f9e2!important;text-shadow:0 0 8px rgba(31,211,155,.5)!important;letter-spacing:.06em!important;}
            .gameloader .tutorial, .gameloader .tutorial span {color:#d9fff1!important;}
            .gameloader .joystick-container i, .gameloader .mobile-fire {color:#6ff0c6!important;}
            .gameloader td.mouse, .gameloader td.keyboard {display:none!important;}
            .stats {color:#d9fff1!important;background:linear-gradient(145deg,rgba(12,37,36,.96),rgba(5,15,20,.97))!important;border:1px solid rgba(103,226,190,.48)!important;border-radius:9px!important;box-shadow:0 5px 18px rgba(0,0,0,.45), inset 0 1px rgba(214,255,241,.08)!important;}
            .stats p, .statinfo span {color:#d9fff1!important;}
            .stats small {color:#8fe9cc!important;}
            .statinfo span:last-child {color:#6ff0c6!important;font-weight:700!important;text-shadow:0 0 8px rgba(31,211,155,.5)!important;}
            #respawn .stats input {background:#0e2422!important;color:#e9fff8!important;border:1px solid rgba(103,226,190,.4)!important;border-radius:6px!important;}
            #respawn .stats input:focus {border-color:#9affdb!important;box-shadow:0 0 0 2px rgba(84,217,171,.16)!important;outline:none!important;}
            #respawn .stats i.fa {display:none!important;}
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
                        const X = -1.5, Y = -1, w = bounds[2] + 2.5, h = bounds[3] + 1.6, inset = 2, cut = 10, rtop = 23;
                        ctx.lineWidth = 1.25; ctx.strokeStyle = 'rgba(100,232,196,.65)';
                        // Leave the upper-right region to the game's separate Escape button.
                        ctx.beginPath(); ctx.moveTo(X+w*0.725,Y+inset); ctx.lineTo(X+inset+cut,Y+inset);
                        ctx.lineTo(X+inset,Y+inset+cut); ctx.lineTo(X+inset,Y+h-inset-cut);
                        ctx.lineTo(X+inset+cut,Y+h-inset); ctx.lineTo(X+w-inset-cut,Y+h-inset);
                        ctx.lineTo(X+w-inset,Y+h-inset-cut); ctx.lineTo(X+w-inset,Y+inset+cut+rtop); ctx.stroke();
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

                // Die Maske öffnet die Anonymous-Settings (statt des alten Facebook-Links)
        document.addEventListener('click', e => {
            const icon = e.target.closest && e.target.closest('i.sbg-facebook');
            if (!icon) return;
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            if (window.__openAnonSettings) window.__openAnonSettings();
        }, true);

        install();
        setInterval(install, 5000);
    })();

    // ▓▓▓ BEREICH: Foxie-Skin (eigener Scope) ▓▓▓
    // Adapted from the MIT-licensed Foxie UI canvas routines.
    (function(){

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Foxie-Canvas-Skin
        // ║ Datei: 05_foxie-skin/canvas-skin.js    Bereich: Foxie-Skin
        // ║ Zeichen-Routinen (fillRect/fillText/…) für das Foxie-UI-Design (MIT-lizenziert).
        // ╚══════════════════════════════════════════════════════════════════════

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

    // ▓▓▓ BEREICH: Chat (eigener Scope) ▓▓▓
    (function () {

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Chat-Kern (Konstanten, State, Storage)
        // ║ Datei: 06_chat/chat-core.js    Bereich: Chat
        // ║ Server-URL, Limits, zentraler state, localStorage-Helfer, Username und Zugangscode.
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   $  ← chat-settings.js, chat-messages.js, server-connection.js, chatbox.js, chat-layout.js, settings-window.js, chat-start.js
        // ║   CODE_REGEX  ← server-connection.js
        // ║   HEX_COLOR  ← chat-settings.js, chat-messages.js, server-connection.js, settings-window.js
        // ║   MAX_MESSAGES  ← chat-messages.js
        // ║   MAX_MSG_LEN  ← chat-messages.js, server-connection.js, chatbox.js
        // ║   SEND_COOLDOWN  ← server-connection.js
        // ║   SERVER_URL  ← server-connection.js
        // ║   SOCKET_IO_CDN  ← server-connection.js
        // ║   VERIFY_COOLDOWN  ← server-connection.js
        // ║   clamp  ← chat-layout.js
        // ║   clearCode  ← server-connection.js
        // ║   getStoredCode  ← server-connection.js
        // ║   getUsername  ← server-connection.js, settings-window.js
        // ║   isChatEnabled  ← chat-start.js
        // ║   saveCode  ← server-connection.js
        // ║   state  ← chat-settings.js, chat-messages.js, server-connection.js, squad-alerts.js, chatbox.js, settings-window.js, chat-start.js
        // ║   storageGet  ← chat-settings.js, squad-alerts.js, chat-layout.js, chat-start.js
        // ║   storageSet  ← chat-settings.js, chat-layout.js, settings-window.js
        // ╚══════════════════════════════════════════════════════════════════════

        'use strict';

        // Enter the URL of your Render server here (with trailing /):
        const SERVER_URL = 'https://starblast-chat-client.onrender.com';
        const SOCKET_IO_CDN = 'https://cdn.socket.io/4.6.1/socket.io.min.js';

        const MAX_MESSAGES = 50;
        const MAX_MSG_LEN = 200;
        const SEND_COOLDOWN = 600;       // ms between two messages
        const VERIFY_COOLDOWN = 5000;    // ms between two /verify attempts
        const CODE_REGEX = /^[A-Z0-9]{9}$/;
        const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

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

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Chat-Einstellungen (Daten)
        // ║ Datei: 06_chat/chat-settings.js    Bereich: Chat
        // ║ Standardwerte, Validierung, Laden/Speichern/Anwenden der Chat-Einstellungen.
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   chat-core.js: $, HEX_COLOR, state, storageGet, storageSet
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   FONT_FAMILIES  ← settings-window.js
        // ║   FONT_SIZES  ← settings-window.js
        // ║   applySettings  ← settings-window.js, chat-start.js
        // ║   defaultSettings  ← settings-window.js
        // ║   loadSettings  ← settings-window.js, chat-start.js
        // ║   sanitizeSettings  ← settings-window.js
        // ║   saveSettings  ← settings-window.js
        // ╚══════════════════════════════════════════════════════════════════════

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

        function defaultSettings() {
            return {
                fontSize: '13px',
                opacity: '0.75',
                chatColor: '#4cb8a0',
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

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Nachrichten anzeigen
        // ║ Datei: 06_chat/chat-messages.js    Bereich: Chat
        // ║ System-/Chat-Nachrichten in die Box schreiben, Online-Zähler, Verbindungsanzeige.
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   chat-core.js: $, HEX_COLOR, MAX_MESSAGES, MAX_MSG_LEN, state
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   addChatMessage  ← server-connection.js
        // ║   addSystemMessage  ← server-connection.js, chatbox.js, settings-window.js
        // ║   updateConnectionStatus  ← server-connection.js, chatbox.js
        // ║   updateOnlineCount  ← server-connection.js
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   nutzt:  window.__squadStyle
        // ╚══════════════════════════════════════════════════════════════════════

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

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Squad-Alerts
        // ║ Datei: 06_chat/squad-alerts.js    Bereich: Chat
        // ║ Alert-Banner (Sonne/Leader/Hilfe …) und die gespeicherten Alert-Tastenkürzel.
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   chat-core.js: state, storageGet
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   SQUAD_SHORTCUTS_KEY  ← settings-window.js
        // ║   alertTypes  ← chatbox.js, settings-window.js
        // ║   readShortcuts  ← chatbox.js, settings-window.js
        // ║   shortcutCapture  ← chatbox.js, settings-window.js
        // ║   showSquadAlert  ← server-connection.js, settings-window.js
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   nutzt:  window.AllyRadar, window.__squadStyle
        // ╚══════════════════════════════════════════════════════════════════════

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

// ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Server-Verbindung (Socket.IO)
        // ║ Datei: 06_chat/server-connection.js    Bereich: Chat
        // ║ Alles was mit dem Render-Server redet: Chat, Verifizierung, Namensstil-Sync, Preset-Sync, Ally-Positionen, Alerts.
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   chat-core.js: $, CODE_REGEX, HEX_COLOR, MAX_MSG_LEN, SEND_COOLDOWN, SERVER_URL, SOCKET_IO_CDN, VERIFY_COOLDOWN, clearCode, getStoredCode, getUsername, saveCode, state
        // ║   chat-messages.js: addChatMessage, addSystemMessage, updateConnectionStatus, updateOnlineCount
        // ║   squad-alerts.js: showSquadAlert
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   connectToServer  ← chat-start.js
        // ║   disconnectFromServer  ← chat-start.js
        // ║   handleVerifyCommand  ← chatbox.js
        // ║   sendChatMessage  ← chatbox.js
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   setzt:  window.__syncPresets, window.__sharedPresetItems, window.__sendAllyPos, window.__allyEdgeArrows
        // ║   nutzt:  window.__squadStyle, window.__anonNames, window.__squadGameName, window.__squadOwnGid, window.AllyRadar
        // ╚══════════════════════════════════════════════════════════════════════

        function autoVerify() {
            const code = getStoredCode();
            if (code && state.socket && state.connected) {
                state.socket.emit('verifyCode', { code: code, username: getUsername() });
            }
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
                    if (!(state.verified && socket.connected)) return;
                    const own = window.__squadStyle.read();
                    const names = window.__anonNames ? window.__anonNames.get() : null;
                    const glow = names && Number.isFinite(names.glow) ? names.glow : own.glow;
                    const plain = names && HEX_COLOR.test(names.color) ? names.color : own.color1;
                    // Advanced style on: share it as it is. Off: share the plain colour + glow of the name,
                    // so other client users see the name exactly as you set it (font 'game' = the game's own font).
                    const shared = own.enabled
                    ? { ...own, glow }
                    : { enabled: true, color1: plain, color2: plain, font: 'game', angle: 0, glow, glowColor: plain, outline: false };
                    // Old-format fields keep servers that still validate the old style from rejecting it.
                    const payload = { ...shared, banner: 'none', image: '', accent: shared.color1, opacity: 0.75 };
                    socket.emit('nameStyle', { name: window.__squadGameName || getUsername(), gid: window.__squadOwnGid, style: payload });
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
            // Server setting (Render env SHOW_ALLY_ARROWS): ally arrows at the screen edge on/off. The radar block reads it.
            socket.on('radarSettings', (d) => { window.__allyEdgeArrows = !(d && d.edgeArrows === false); });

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

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Chatbox (UI + Eingabe)
        // ║ Datei: 06_chat/chatbox.js    Bereich: Chat
        // ║ Chatbox erzeugen/entfernen, Eingabefeld, Chat-Befehle (/verify, /alert …) und globale Tasten.
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   chat-core.js: $, MAX_MSG_LEN, state
        // ║   chat-messages.js: addSystemMessage, updateConnectionStatus
        // ║   squad-alerts.js: alertTypes, readShortcuts, shortcutCapture
        // ║   server-connection.js: handleVerifyCommand, sendChatMessage
        // ║   chat-layout.js: resizeOverlayVisible, toggleResizeMode
        // ║   settings-window.js: openSettingsWindow
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   bindGlobalKeys  ← chat-start.js
        // ║   closeInput  ← chat-layout.js
        // ║   createChatbox  ← chat-start.js
        // ║   removeChatbox  ← chat-start.js
        // ║   setupInputEvents  ← chat-start.js
        // ╚══════════════════════════════════════════════════════════════════════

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
            box.style.cssText = 'position:fixed;top:420px;right:0;width:383px;height:221px;box-sizing:border-box;background:transparent;border:2px solid #4cb8a0;border-radius:8px;font-family:Arial,sans-serif;z-index:9998;display:flex;flex-direction:column;transition:opacity 0.2s ease;opacity:0.75;pointer-events:none';
            const header = document.createElement('div');
            header.id = 'chat-header';
            header.style.cssText = 'color:#4cb8a0;font-size:12px;font-weight:bold;padding:4px 8px;text-shadow:2px 2px 4px black;display:flex;justify-content:space-between;align-items:center';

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
            separator.style.cssText = 'height:1px;background-color:#4cb8a0;margin:0 4px';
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
            input.style.cssText = 'flex:1;background:rgba(0,0,0,0);border:1px solid #4cb8a0;border-radius:4px;color:#ffffff;padding:8px;font-size:12px;outline:none';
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

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Chatbox-Position/Größe
        // ║ Datei: 06_chat/chat-layout.js    Bereich: Chat
        // ║ Gespeichertes Layout, Anwenden aufs Fenster, Resize-Modus (F1).
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   chat-core.js: $, clamp, storageGet, storageSet
        // ║   chatbox.js: closeInput
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   applySavedChatboxConfig  ← chat-start.js
        // ║   resizeOverlayVisible  ← chatbox.js
        // ║   toggleResizeMode  ← chatbox.js
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   setzt:  window.__anonChatboxClamp
        // ╚══════════════════════════════════════════════════════════════════════

        const DEFAULT_CHAT_LAYOUT = { width: 383, height: 221, ax: 'right', mx: 0, ay: 'top', my: 420 };
        let chatLayout = null;   // { width, height, ax:'left'|'right', mx, ay:'top'|'bottom', my }

        function loadChatLayout() {
            let c = null;
            try { c = JSON.parse(storageGet('chatboxConfig') || 'null'); } catch (e) { c = null; }
            if (!c || typeof c !== 'object') return { ...DEFAULT_CHAT_LAYOUT };
            const num = (v) => {
                if (typeof v === 'number' && Number.isFinite(v)) return v;
                const m = /^(-?\d+(?:\.\d+)?)px$/.exec(String(v));
                return m ? parseFloat(m[1]) : null;
            };
            const width = num(c.width), height = num(c.height);
            if (width === null || height === null) return { ...DEFAULT_CHAT_LAYOUT };

            if ((c.ax === 'left' || c.ax === 'right') && (c.ay === 'top' || c.ay === 'bottom') && num(c.mx) !== null && num(c.my) !== null) {
                return { width, height, ax: c.ax, mx: num(c.mx), ay: c.ay, my: num(c.my) };
            }
            // Altes Format (left/top): zum näheren Rand umrechnen
            const left = num(c.left), top = num(c.top);
            if (left === null || top === null) return { ...DEFAULT_CHAT_LAYOUT };
            const ax = left + width / 2 > window.innerWidth / 2 ? 'right' : 'left';
            const ay = top + height / 2 > window.innerHeight / 2 ? 'bottom' : 'top';
            return {
                width, height, ax, ay,
                mx: ax === 'right' ? window.innerWidth - left - width : left,
                my: ay === 'bottom' ? window.innerHeight - top - height : top
            };
        }

        // Wendet das Layout an, ohne die gespeicherten Abstände zu verändern.
        function applyChatLayout(box, l) {
            if (!box || !l) return;
            const width = clamp(l.width, 200, window.innerWidth);
            const height = clamp(l.height, 100, window.innerHeight);
            const mx = clamp(l.mx, 0, Math.max(0, window.innerWidth - width));
            const my = clamp(l.my, 0, Math.max(0, window.innerHeight - height));
            box.style.width = width + 'px';
            box.style.height = height + 'px';
            box.style.left = l.ax === 'left' ? mx + 'px' : 'auto';
            box.style.right = l.ax === 'right' ? mx + 'px' : 'auto';
            box.style.top = l.ay === 'top' ? my + 'px' : 'auto';
            box.style.bottom = l.ay === 'bottom' ? my + 'px' : 'auto';
        }

        function applySavedChatboxConfig() {
            const box = $('survival-chatbox');
            if (!box) return;
            chatLayout = loadChatLayout();
            applyChatLayout(box, chatLayout);
        }

        function clampChatboxToViewport() {
            applyChatLayout($('survival-chatbox'), chatLayout);
        }

        if (!window.__anonChatboxClamp) { window.__anonChatboxClamp = true; addEventListener('resize', () => clampChatboxToViewport()); }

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

                const width = Math.round(rect.width), height = Math.round(rect.height);
                const ax = rect.left + rect.width / 2 > window.innerWidth / 2 ? 'right' : 'left';
                const ay = rect.top + rect.height / 2 > window.innerHeight / 2 ? 'bottom' : 'top';
                chatLayout = {
                    width, height, ax, ay,
                    mx: Math.max(0, Math.round(ax === 'right' ? window.innerWidth - rect.right : rect.left)),
                    my: Math.max(0, Math.round(ay === 'bottom' ? window.innerHeight - rect.bottom : rect.top))
                };
                box.style.display = 'flex';
                applyChatLayout(box, chatLayout);
                storageSet('chatboxConfig', JSON.stringify(chatLayout));
            }
        }

// ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Einstellungsfenster (/settings)
        // ║ Datei: 06_chat/settings-window.js    Bereich: Chat
        // ║ Großes Einstellungsfenster mit den Tabs Chat, Name, Shortcuts, Weapon Store …
        // ║ Weapon Store hat bei den Hotkeys auch "alle Secondaries löschen" (Config-Feld dumpKey, Standard Shift, umbelegbar).
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   chat-core.js: $, HEX_COLOR, getUsername, state, storageSet
        // ║   chat-settings.js: FONT_FAMILIES, FONT_SIZES, applySettings, defaultSettings, loadSettings, sanitizeSettings, saveSettings
        // ║   chat-messages.js: addSystemMessage
        // ║   squad-alerts.js: SQUAD_SHORTCUTS_KEY, alertTypes, readShortcuts, shortcutCapture, showSquadAlert
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   openSettingsWindow  ← chatbox.js
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   setzt:  window.__openAnonSettings
        // ║   nutzt:  window.__squadStyle, window.__anonNames, window.__anonInv, window.__squadGameName
        // ╚══════════════════════════════════════════════════════════════════════

        const SETTINGS_TABS = [['chat', 'Chat'], ['style', 'Name'], ['keys', 'Shortcuts'], ['weapons', 'Weapon Store'], ['data', 'Backup']];
        const ALERT_LABELS = [['sun', 'Meet at the sun'], ['leader', 'Meet at the leader'], ['leaderAttack', 'Attack the leader'], ['help', 'I need help']];

        const FONT_GROUPS = [
            ['System', ['Arial', 'Georgia', 'Verdana', 'Courier New', 'Trebuchet MS', 'Impact']],
            ['Tech', ['Exo 2', 'Orbitron', 'Aldrich', 'Jura', 'Zen Dots', 'Tilt Warp', 'Wallpoet', 'Righteous', 'Press Start 2P', 'Black Ops One']],
            ['Display', ['Bebas Neue', 'Monoton', 'Faster One', 'Bungee Shade', 'Bungee Inline', 'Bungee Spice', 'Fascinate', 'Frijole', 'Trade Winds', 'Cinzel', 'Rubik Glitch', 'Rubik Wet Paint', 'Rubik Iso', 'Rubik Spray Paint', 'Rubik Vinyl']],
            ['Dark', ['Nosifer', 'Creepster', 'Butcherman', 'Pirata One', 'UnifrakturCook', 'Metal Mania']],
            ['Script', ['Great Vibes', 'Sacramento', 'Dancing Script', 'Pacifico', 'Lobster', 'Permanent Marker']],
            ['Fun', ['Bangers', 'Luckiest Guy', 'Fredoka One']]
        ];

        const STYLE_DEFAULTS = { enabled: false, color1: '#60fbc7', color2: '#66ccff', font: 'Arial', angle: 0, glow: 22, glowColor: '#60fbc7', outline: false };

        const STYLE_PRESETS = [
            { label: 'Mint',  color1: '#00ff88', color2: '#66ccff', angle: 0,  glow: 12, glowColor: '#00ff88', outline: false },
            { label: 'Fire',  color1: '#ff3b1f', color2: '#ffd23f', angle: 90, glow: 14, glowColor: '#ff6a00', outline: true },
            { label: 'Ice',   color1: '#e0f7ff', color2: '#3aa0ff', angle: 45, glow: 12, glowColor: '#66ccff', outline: false },
            { label: 'Neon',  color1: '#ff2fd6', color2: '#2ff3ff', angle: 0,  glow: 16, glowColor: '#ff2fd6', outline: false },
            { label: 'Gold',  color1: '#fff1a8', color2: '#d99a00', angle: 90, glow: 10, glowColor: '#ffcc33', outline: true },
            { label: 'Toxic', color1: '#b6ff00', color2: '#00c853', angle: 0,  glow: 14, glowColor: '#b6ff00', outline: false }
        ];

        const DEFAULT_GLOW = 22;
        const GAME_KEY_CODES = /^(Key[WASDEXZ]|Arrow(?:Up|Down|Left|Right)|Digit\d)$/;
        const RESERVED_KEYS = /^(Enter|Space|Tab|Escape|F1|Shift|ShiftLeft|ShiftRight)$/; // Shift is only for the Weapon Store "delete all secondaries" key
        const ARROW_GLYPHS = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
        const keyName = (code) => ARROW_GLYPHS[code] || String(code).replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ');
        const cleanKeys = (k) => Object.fromEntries(alertTypes.filter((t) => typeof k[t] === 'string' && k[t]).map((t) => [t, k[t]]));
        const CHAT_FP_KEYS = ['fontSize', 'opacity', 'chatColor', 'showBorder', 'fontFamily', 'nameBold'];

        let lastSettingsTab = 'chat';
        let closeSettingsWindow = null;

        function injectSettingsStyles() {
            if ($('chat-settings-style')) return;
            const css = document.createElement('style');
            css.id = 'chat-settings-style';
            css.textContent = `
#chat-settings-overlay{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:rgba(2,8,10,.78);backdrop-filter:blur(3px);font-family:Arial,sans-serif}
#chat-settings-window{
  --ac:#1fd39b;--line:rgba(103,226,190,.35);--txt:#d9fff1;--mut:#8eb5a9;--field:#0e2422;
  width:min(580px,96vw);height:min(700px,92vh);display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;
  color:var(--txt);font-size:13px;line-height:1.35;outline:none;
  background:linear-gradient(145deg,rgba(12,37,36,.98),rgba(5,15,20,.98));
  border:1px solid rgba(103,226,190,.4);border-radius:12px;box-shadow:0 18px 60px rgba(0,0,0,.65);accent-color:var(--ac);
}
#chat-settings-window *{box-sizing:border-box}
#chat-settings-window [hidden]{display:none!important}
#chat-settings-window .cs-head{display:flex;align-items:center;gap:12px;padding:12px 16px;background:linear-gradient(100deg,#123f39,#0a2024);border-bottom:1px solid var(--line)}
#chat-settings-window .cs-title{font:18px 'Black Ops One','Orbitron','Arial Black',sans-serif;letter-spacing:.2em;color:#eafff8;text-shadow:0 0 10px rgba(31,211,155,.5)}
#chat-settings-window .cs-sub{flex:1;color:var(--mut);font-size:11px;letter-spacing:.1em;text-transform:uppercase}
#chat-settings-window .cs-x{background:none;border:0;color:#9dffe0;font-size:18px;line-height:1;cursor:pointer;opacity:.85;transition:color .15s,transform .15s}
#chat-settings-window .cs-x:hover{color:#ff6b6b;transform:scale(1.15);opacity:1}
#chat-settings-window .cs-tabs{display:flex;border-bottom:1px solid var(--line);background:rgba(0,0,0,.18)}
#chat-settings-window .cs-tab{flex:1;padding:10px 4px;background:none;border:0;border-bottom:2px solid transparent;color:var(--mut);font:inherit;font-size:11px;text-transform:uppercase;letter-spacing:.12em;cursor:pointer;transition:color .12s}
#chat-settings-window .cs-tab:hover{color:var(--txt)}
#chat-settings-window .cs-tab.active{color:#83eac8;border-bottom-color:#83eac8;text-shadow:0 0 8px rgba(99,216,174,.5)}
#chat-settings-window .cs-body{flex:1;overflow-y:auto;padding:0 16px 14px;scrollbar-width:thin;scrollbar-color:rgba(103,226,190,.4) transparent}
#chat-settings-window .cs-pane{padding-top:0}
#chat-settings-window .cs-pane:not(.has-prev){padding-top:14px}
#chat-settings-window .cs-sec{margin-bottom:18px}
#chat-settings-window .cs-sec-title{margin:0 0 8px;padding-bottom:5px;border-bottom:1px solid rgba(103,226,190,.2);font-size:11px;color:#83eac8;text-transform:uppercase;letter-spacing:.14em}
#chat-settings-window .cs-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:32px;margin:6px 0}
#chat-settings-window .cs-lbl{color:var(--txt)}
#chat-settings-window .cs-hint{margin:4px 0;color:var(--mut);font-size:11px}
#chat-settings-window .cs-hint:empty{display:none}
#chat-settings-window .cs-adv{margin-top:6px;padding:4px 12px 8px;border:1px solid rgba(103,226,190,.2);border-radius:8px;background:rgba(0,0,0,.15)}
#chat-settings-window .cs-select,.cs-search,.cs-text{background:var(--field);color:#e9fff8;border:1px solid var(--line);border-radius:6px;padding:6px 8px;font:inherit;outline:none}
#chat-settings-window .cs-select:focus,.cs-search:focus,.cs-text:focus{border-color:#9affdb;box-shadow:0 0 0 2px rgba(84,217,171,.16)}
#chat-settings-window .cs-select{min-width:150px}
#chat-settings-window input[type=color].cs-color{width:38px;height:26px;padding:0;border:1px solid var(--line);border-radius:5px;background:var(--field);cursor:pointer}
#chat-settings-window input[type=range].cs-range{width:150px;accent-color:var(--ac)}
#chat-settings-window .cs-val{min-width:38px;text-align:right;color:var(--mut)}
#chat-settings-window .cs-btn{background:rgba(20,45,39,.72);color:#d9fff3;border:1px solid rgba(99,216,174,.35);border-radius:6px;padding:7px 12px;font:inherit;font-size:11px;text-transform:uppercase;letter-spacing:.08em;cursor:pointer;transition:background .12s,box-shadow .12s}
#chat-settings-window .cs-btn:hover:not(:disabled){background:rgba(26,92,70,.75);box-shadow:0 0 8px rgba(99,216,174,.3)}
#chat-settings-window .cs-btn:disabled{opacity:.4;cursor:default}
#chat-settings-window .cs-btn.primary{background:linear-gradient(125deg,#103a35,#148a70);border-color:rgba(163,255,226,.55);color:#fff}
#chat-settings-window .cs-btn.danger:hover:not(:disabled){background:rgba(120,30,30,.7);border-color:#ff6b6b}
#chat-settings-window .cs-btn.small{padding:4px 8px}
#chat-settings-window .cs-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
#chat-settings-window .cs-switch{position:relative;display:inline-block;width:38px;height:20px;flex:none}
#chat-settings-window .cs-switch input{position:absolute;opacity:0;width:0;height:0}
#chat-settings-window .cs-switch span{position:absolute;inset:0;background:#16302d;border:1px solid var(--line);border-radius:20px;cursor:pointer;transition:.15s}
#chat-settings-window .cs-switch span::before{content:"";position:absolute;left:2px;top:2px;width:14px;height:14px;border-radius:50%;background:#cfeee4;transition:.15s}
#chat-settings-window .cs-switch input:checked+span{background:linear-gradient(120deg,#148a70,#1fd39b);border-color:#1fd39b}
#chat-settings-window .cs-switch input:checked+span::before{transform:translateX(18px);background:#eafff8}
#chat-settings-window .cs-switch input:focus-visible+span{outline:2px solid #9affdb;outline-offset:2px}
#chat-settings-window .cs-prevwrap{padding:10px;border:1px solid var(--line);border-radius:8px;background:radial-gradient(circle at 20% 20%,#12303a,#050b10 70%)}
#chat-settings-window .cs-sticky{position:sticky;top:0;z-index:5;margin:0 -16px 14px;padding:14px 16px 10px;background:#0b1d20;border-bottom:1px solid var(--line);box-shadow:0 -16px 0 #0b1d20,0 8px 14px rgba(0,0,0,.35)}
#chat-settings-window .cs-chatprev{border:2px solid;border-radius:8px;padding-bottom:6px;background:rgba(0,0,0,.25);transition:opacity .15s}
#chat-settings-window .cs-chatprev-head{display:flex;align-items:center;justify-content:space-between;padding:4px 8px;font-size:14px;font-weight:bold;text-shadow:2px 2px 4px #000}
#chat-settings-window .cs-chatprev-sep{height:1px;margin:0 4px 4px}
#chat-settings-window .cs-chatprev-msgs{padding:2px 8px;color:#fff;line-height:1.3}
#chat-settings-window .cs-nameline{margin-top:8px;padding:6px 10px;border-radius:6px;background:rgba(0,0,0,.3);font-size:15px;color:#fff}
#chat-settings-window .cs-chips{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:6px}
#chat-settings-window .cs-chip{padding:7px 4px;background:var(--field);color:var(--txt);border:1px solid var(--line);border-radius:6px;font:inherit;cursor:pointer}
#chat-settings-window .cs-chip:hover{border-color:#9affdb}
#chat-settings-window .cs-chip.active{border-color:#9affdb;background:linear-gradient(120deg,#123f39,#148a70);color:#fff;box-shadow:0 0 8px rgba(31,211,155,.3)}
#chat-settings-window .cs-btn.cs-fontbtn{display:flex;align-items:center;justify-content:space-between;width:100%;padding:8px 10px;font-size:15px;text-transform:none;letter-spacing:0}
#chat-settings-window .cs-pop{margin-top:6px;padding:8px;background:rgba(5,15,18,.98);border:1px solid var(--line);border-radius:8px}
#chat-settings-window .cs-pop .cs-search{width:100%}
#chat-settings-window .cs-poplist{max-height:230px;margin-top:6px;overflow-y:auto;scrollbar-width:thin;scrollbar-color:rgba(103,226,190,.4) transparent}
#chat-settings-window .cs-fontgrp{margin:8px 0 4px;color:#83eac8;font-size:10px;letter-spacing:.14em;text-transform:uppercase}
#chat-settings-window .cs-fontitem{display:block;width:100%;padding:5px 8px;background:none;border:0;border-radius:5px;color:#e9fff8;font-size:16px;text-align:left;cursor:pointer}
#chat-settings-window .cs-fontitem:hover{background:rgba(31,211,155,.15)}
#chat-settings-window .cs-fontitem.active{background:rgba(31,211,155,.3)}
#chat-settings-window .cs-key{min-width:96px}
#chat-settings-window .cs-key.capturing{border-color:#ffd23f;color:#ffd23f}
#chat-settings-window .cs-warn{margin:-2px 0 6px;color:#ffd23f;font-size:11px}
#chat-settings-window .cs-warn:empty{display:none}
#chat-settings-window .cs-wrow{display:flex;align-items:center;gap:8px;margin:6px 0;padding:6px 8px;border:1px solid rgba(103,226,190,.2);border-radius:8px;background:rgba(0,0,0,.15)}
#chat-settings-window .cs-wrow.off{opacity:.55}
#chat-settings-window .cs-wrow .cs-select{flex:1;min-width:0}
#chat-settings-window .cs-wrank{min-width:18px;color:var(--mut);text-align:right}
#chat-settings-window .cs-foot{display:flex;align-items:center;gap:8px;padding:10px 16px;background:rgba(4,12,14,.9);border-top:1px solid var(--line)}
#chat-settings-window .cs-dirty{color:#ffd23f;font-size:12px}
@media (max-width:480px){
  #chat-settings-window .cs-wrow{flex-wrap:wrap}
  #chat-settings-window .cs-wrow .cs-select{flex:1 1 100%}
  #chat-settings-window .cs-chips{grid-template-columns:repeat(2,1fr)}
  #chat-settings-window .cs-row{flex-wrap:wrap}
  #chat-settings-window .cs-tab{font-size:10px;letter-spacing:.04em}
}
`;
            document.head.appendChild(css);
        }

        function openSettingsWindow() {
            // Toggle: a second /settings closes the open window.
            if (closeSettingsWindow && $('chat-settings-overlay')) { closeSettingsWindow(); return; }
            const stale = $('chat-settings-overlay');
            if (stale) stale.remove();
            injectSettingsStyles();

            const fonts = window.__squadStyle.fonts;
            const bridge = window.__anonNames || null;     // own-name colour/glow/marker of the ANONYMOUS panel (module 1)

            // ---- Drafts: edited live, only committed on Save ----
            let savedChat = sanitizeSettings(state.settings || loadSettings());
            const startStyle = { ...STYLE_DEFAULTS, ...window.__squadStyle.read() };
            const bridgeNow = bridge ? bridge.get() : null;
            // One colour for everything: if the advanced style is off, the in-game name colour is the source.
            if (!startStyle.enabled && bridgeNow && HEX_COLOR.test(bridgeNow.color)) { startStyle.color1 = bridgeNow.color; startStyle.glowColor = bridgeNow.color; }
            let savedGlow = bridgeNow && Number.isFinite(bridgeNow.glow) ? bridgeNow.glow : DEFAULT_GLOW;
            startStyle.glow = savedGlow;
            let savedMarker = bridgeNow && typeof bridgeNow.marker === 'boolean' ? bridgeNow.marker : true;
            let savedStyle = { ...startStyle };
            let savedKeys = { ...readShortcuts() };
            const inv = window.__anonInv;                      // Weapon Store module (Module 4)
            let savedWs = inv ? inv.getConfig() : null;
            let wsCfg = inv ? inv.getConfig() : null;
            let chat = { ...savedChat };
            let style = { ...savedStyle };
            let glow = savedGlow;
            let marker = savedMarker;
            let keys = { ...savedKeys };
            let gradientOn = style.color1.toLowerCase() !== style.color2.toLowerCase();
            let color2Memory = gradientOn ? style.color2 : STYLE_DEFAULTS.color2;
            let popOpen = false;

            const normColors = () => { style.color2 = gradientOn ? color2Memory : style.color1; };

            // ---- Tiny DOM helper ----
            const mk = (tag, props, ...kids) => {
                const node = document.createElement(tag);
                for (const [key, value] of Object.entries(props || {})) {
                    if (value == null || value === false) continue;
                    if (key === 'class') node.className = value;
                    else if (key === 'text') node.textContent = value;
                    else if (key === 'style') node.style.cssText = value;
                    else if (key === 'value' || key === 'checked') node[key] = value;
                    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
                    else node.setAttribute(key, value === true ? '' : value);
                }
                node.append(...kids.filter((k) => k != null && k !== false));
                return node;
            };

            // ---- Form plumbing: every control registers a sync function ----
            const syncs = [];
            const reg = (fn) => { syncs.push(fn); };
            const syncAll = () => syncs.forEach((fn) => fn());

            const fingerprint = (c, s, k, g, m, w) => JSON.stringify([
                CHAT_FP_KEYS.map((key) => c[key]),
                Object.keys(STYLE_DEFAULTS).map((key) => s[key]),
                alertTypes.map((t) => k[t] || null),
                g,
                m,
                w
            ]);
            const isDirty = () => fingerprint(chat, style, keys, glow, marker, wsCfg) !== fingerprint(savedChat, savedStyle, savedKeys, savedGlow, savedMarker, savedWs);
            const saveBtn = mk('button', { type: 'button', class: 'cs-btn primary', text: 'Save' });
            const dirtyNote = mk('span', { class: 'cs-dirty', text: '● Unsaved changes', hidden: true });
            const updateDirty = () => { const d = isDirty(); saveBtn.disabled = !d; dirtyNote.hidden = !d; };

            const applyChat = () => {
                chat = sanitizeSettings(chat);
                chat.nameColor = style.color1;
                state.settings = chat;          // live preview in the real chatbox
                applySettings(chat);
                chatPreview();
                updateDirty();
            };
            const styleChanged = () => {
                normColors();
                style.glow = glow;
                chat.nameColor = style.color1;
                state.settings = sanitizeSettings(chat);
                stylePreview(); chatPreview(); updateDirty();
            };

            // ---- Control builders ----
            const section = (title, ...kids) => mk('div', { class: 'cs-sec' }, mk('div', { class: 'cs-sec-title', text: title }), ...kids);
            const row = (label, control) => mk('div', { class: 'cs-row' }, mk('span', { class: 'cs-lbl', text: label }), control);
            const button = (text, onclick, cls, title) => mk('button', { type: 'button', class: 'cs-btn ' + (cls || ''), text, title, onclick });
            const toggle = (get, set) => {
                const input = mk('input', { type: 'checkbox', onchange: () => set(input.checked) });
                reg(() => { input.checked = !!get(); });
                return mk('label', { class: 'cs-switch' }, input, mk('span'));
            };
            const colorInput = (get, set) => {
                const input = mk('input', { type: 'color', class: 'cs-color', oninput: () => set(input.value) });
                reg(() => { input.value = get(); });
                return input;
            };
            const select = (options, get, set, previewFont) => {
                const sel = mk('select', { class: 'cs-select', onchange: () => set(sel.value) },
                               ...options.map(([value, label]) => mk('option', { value, text: label, style: previewFont ? 'font-family:' + value : null })));
                reg(() => { sel.value = get(); });
                return sel;
            };
            const range = (min, max, step, get, set, fmt) => {
                const out = mk('span', { class: 'cs-val' });
                const input = mk('input', {
                    type: 'range', class: 'cs-range', min, max, step,
                    oninput: () => { set(Number(input.value)); out.textContent = fmt(Number(input.value)); }
                });
                reg(() => { input.value = get(); out.textContent = fmt(Number(input.value)); });
                return mk('span', { style: 'display:flex;align-items:center;gap:8px' }, input, out);
            };

            // The name exactly as chat shows it: gradient only with the advanced style, otherwise one colour.
            const ownName = () => String(window.__squadGameName || getUsername()).slice(0, 24);
            const nameSpan = (text, bold) => {
                const nm = mk('span', { class: 'chat-name', text, style: 'font-weight:' + (bold ? 'bold' : 'normal') });
                if (style.enabled) window.__squadStyle.applyElement(nm, { ...style, glow, enabled: true });
                else nm.style.color = style.color1;
                return nm;
            };

            // =====================================================
            // TAB: Chat
            // =====================================================
            const chatPrev = mk('div', { class: 'cs-chatprev' });
            const chatPreview = () => {
                const line = (nameNode, text) => mk('div', null, nameNode, mk('span', { style: 'color:#fff', text: ' ' + text }));
                chatPrev.style.fontFamily = chat.fontFamily;
                chatPrev.style.borderColor = chat.showBorder ? chat.chatColor : 'transparent';
                chatPrev.style.opacity = chat.opacity;
                const ally = mk('span', { class: 'chat-name', text: 'Ally:', style: 'color:#fff;font-weight:' + (chat.nameBold ? 'bold' : 'normal') });
                chatPrev.replaceChildren(
                    mk('div', { class: 'cs-chatprev-head', style: 'color:' + chat.chatColor },
                       mk('span', { text: 'ANONYMOUS · 3' }),
                       mk('span', { style: 'width:8px;height:8px;border-radius:50%;background:#00ff88' })),
                    mk('div', { class: 'cs-chatprev-sep', style: 'background:' + (chat.showBorder ? chat.chatColor : 'transparent') }),
                    mk('div', { class: 'cs-chatprev-msgs', style: 'font-size:' + chat.fontSize },
                       line(nameSpan(ownName() + ':', chat.nameBold), 'Meet at the sun!'),
                       line(ally, 'On my way'),
                       mk('div', { class: 'chat-system', text: '✅ Verified!' }))
                );
            };

            const chatPane = [
                mk('div', { class: 'cs-sticky' },
                   mk('div', { class: 'cs-sec-title', text: 'Preview' }),
                   mk('div', { class: 'cs-prevwrap' }, chatPrev),
                   mk('div', { class: 'cs-hint', text: 'Changes also show live in the real chat box. Nothing is kept until you press Save.' })),
                section('Text',
                        row('Font size', select(FONT_SIZES.map((v) => [v, v + (v === '13px' ? ' (default)' : '')]), () => chat.fontSize, (v) => { chat.fontSize = v; applyChat(); })),
                        row('Font family', select(FONT_FAMILIES.map((f) => [f.value, f.label]), () => chat.fontFamily, (v) => { chat.fontFamily = v; applyChat(); }, true))),
                section('Window',
                        row('Opacity', range(20, 100, 5, () => Math.round(parseFloat(chat.opacity) * 100), (v) => { chat.opacity = (v / 100).toFixed(2); applyChat(); }, (v) => v + '%')),
                        row('Show border', toggle(() => chat.showBorder, (v) => { chat.showBorder = v; applyChat(); })),
                        row('Border color', colorInput(() => chat.chatColor, (v) => { chat.chatColor = v; applyChat(); }))),
                section('Names',
                        row('Bold names', toggle(() => chat.nameBold, (v) => { chat.nameBold = v; applyChat(); })),
                        mk('div', { class: 'cs-hint', text: 'Your own name colour and style are set in the Name tab – one setting for chat, leaderboard and game.' })),
                mk('div', { class: 'cs-btns' }, button('Reset chat settings', () => { const keep = chat.nameColor; chat = defaultSettings(); chat.nameColor = keep; syncAll(); applyChat(); }))
            ];

            // =====================================================
            // TAB: Name (colour + glow + advanced style + script marker)
            // =====================================================
            const BW = 520, RH = 36, BH = 44;
            const boardCanvas = mk('canvas', { width: BW * 2, height: BH * 2, style: 'width:100%;height:auto;display:block;border-radius:8px;border:1px solid rgba(103,226,190,.35)' });
            // The canvas hook that restyles the game's own name must never touch this preview.
            boardCanvas.__anonPreview = true;
            const nameLine = mk('div', { class: 'cs-nameline' });
            const styleHint = mk('div', { class: 'cs-hint' });
            let fontAsked = '';

            // What the game will really draw for me.
            const effective = () => style.enabled
            ? { ...style, glow, enabled: true }
            : { ...style, color2: style.color1, angle: 0, font: 'Arial', glowColor: style.color1, glow, outline: false, enabled: false };

            // A web font only draws on a canvas once its stylesheet AND font file are in: wait for that, then redraw.
            const ensureFont = () => {
                if (!style.enabled || style.font === fontAsked) return;
                const wanted = style.font;
                fontAsked = wanted;
                window.__squadStyle.fontReady(wanted).then(() => { if (style.font === wanted) drawBoard(); });
            };

            const paintName = (g, text, x, y, size, align, eff, outline) => {
                g.save();
                g.textAlign = align; g.textBaseline = 'middle';
                g.font = 'bold ' + size + 'px "' + eff.font + '", Arial, sans-serif';
                const width = g.measureText(text).width;
                if (outline) { g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.65)'; g.strokeText(text, x, y); }
                g.fillStyle = window.__squadStyle.textFill(g, x, y, width, size, align, eff);
                g.shadowColor = eff.glowColor; g.shadowBlur = eff.glow * 2;
                g.fillText(text, x, y);
                g.restore();
            };

            // Your own name on a leaderboard row (rank, name, score).
            const drawBoard = () => {
                const g = boardCanvas.getContext('2d');
                if (!g) return;
                const eff = effective();
                ensureFont();
                g.setTransform(2, 0, 0, 2, 0, 0);
                g.clearRect(0, 0, BW, BH);
                g.fillStyle = '#050b10'; g.fillRect(0, 0, BW, BH);
                const y = 4;
                const bg = g.createLinearGradient(0, 0, BW, 0);
                bg.addColorStop(0, 'rgba(20,60,55,.94)'); bg.addColorStop(.45, 'rgba(12,34,36,.94)'); bg.addColorStop(1, 'rgba(7,23,27,.94)');
                g.fillStyle = bg; g.fillRect(0, y, BW, RH);
                g.textBaseline = 'middle'; g.textAlign = 'left';
                g.fillStyle = '#8eb5a9'; g.font = '14px Arial'; g.fillText('1.', 10, y + RH / 2);
                paintName(g, ownName(), 38, y + RH / 2, 16, 'left', eff, eff.outline);
                g.fillStyle = '#d9fff3'; g.font = '14px Arial'; g.textAlign = 'right'; g.fillText('12400', BW - 12, y + RH / 2);
            };

            const stylePreview = () => {
                // A drawing error must never stop the other preview parts or the dirty state from updating.
                try { drawBoard(); } catch (e) { console.error('[Anon] name preview failed:', e); }
                nameLine.replaceChildren(nameSpan(ownName() + ':', true), mk('span', { text: ' Meet at the sun!' }));
                if (!style.enabled && glow > 0) nameLine.firstChild.style.textShadow = '0 0 ' + glow / 2 + 'px ' + style.color1;
                styleHint.textContent = style.enabled
                    ? 'Gradient, angle, glow, font and outline are visible to other client users.'
                : 'Advanced style is off: colour and glow are still shared with other client users.';
            };

            // Stays visible while the settings below scroll.
            const previewBox = mk('div', { class: 'cs-sticky' }, mk('div', { class: 'cs-sec-title', text: 'Preview' }), boardCanvas, nameLine, styleHint);

            // ---- Font picker: grouped, searchable, each font shown in itself (loaded lazily) ----
            const fontBtnLabel = mk('span');
            const fontBtn = mk('button', { type: 'button', class: 'cs-btn cs-fontbtn', 'aria-haspopup': 'listbox', 'aria-expanded': 'false' }, fontBtnLabel, mk('span', { text: '▾' }));
            const fontSearch = mk('input', { type: 'text', class: 'cs-search', placeholder: 'Search fonts…', autocomplete: 'off' });
            const fontList = mk('div', { class: 'cs-poplist', role: 'listbox' });
            const fontPop = mk('div', { class: 'cs-pop', hidden: true }, fontSearch, fontList);
            const fontIO = 'IntersectionObserver' in window
            ? new IntersectionObserver((entries) => {
                for (const entry of entries) {
                    if (!entry.isIntersecting) continue;
                    window.__squadStyle.loadFont(entry.target.dataset.font);
                    fontIO.unobserve(entry.target);
                }
            }, { root: fontList })
            : null;
            reg(() => {
                fontBtnLabel.textContent = style.font;
                fontBtnLabel.style.fontFamily = '"' + style.font + '",sans-serif';
                window.__squadStyle.loadFont(style.font);
            });

            const closePop = () => { popOpen = false; fontPop.hidden = true; fontBtn.setAttribute('aria-expanded', 'false'); };
            const pickFont = (name) => {
                style.font = name;
                window.__squadStyle.loadFont(name);
                closePop(); syncAll(); styleChanged();
            };
            const renderFonts = () => {
                const q = fontSearch.value.trim().toLowerCase();
                if (fontIO) fontIO.disconnect();
                fontList.replaceChildren();
                const known = new Set(FONT_GROUPS.flatMap(([, list]) => list));
                const groups = FONT_GROUPS.map(([title, list]) => [title, list.filter((f) => fonts.includes(f))]);
                const rest = fonts.filter((f) => !known.has(f));
                if (rest.length) groups.push(['Other', rest]);
                let first = '';
                for (const [title, list] of groups) {
                    const shown = list.filter((f) => f.toLowerCase().includes(q));
                    if (!shown.length) continue;
                    fontList.append(mk('div', { class: 'cs-fontgrp', text: title }));
                    for (const f of shown) {
                        const item = mk('button', {
                            type: 'button', role: 'option', text: f,
                            class: 'cs-fontitem' + (f === style.font ? ' active' : ''),
                            style: 'font-family:"' + f + '",sans-serif',
                            onclick: () => pickFont(f)
                        });
                        item.dataset.font = f;
                        first = first || f;
                        if (fontIO) fontIO.observe(item); else window.__squadStyle.loadFont(f);
                        fontList.append(item);
                    }
                }
                if (!first) fontList.append(mk('div', { class: 'cs-hint', text: 'No font found.' }));
                fontSearch.dataset.first = first;
            };
            const openPop = () => {
                popOpen = true; fontPop.hidden = false;
                fontBtn.setAttribute('aria-expanded', 'true');
                fontSearch.value = '';
                renderFonts();
                fontSearch.focus();
                const active = fontList.querySelector('.active');
                if (active) active.scrollIntoView({ block: 'center' });
            };
            fontBtn.addEventListener('click', () => (popOpen ? closePop() : openPop()));
            fontSearch.addEventListener('input', renderFonts);
            fontSearch.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && fontSearch.dataset.first) { e.preventDefault(); pickFont(fontSearch.dataset.first); }
            });
            const fontField = mk('div', { style: 'margin:8px 0' }, mk('div', { class: 'cs-lbl', text: 'Font', style: 'margin-bottom:4px' }), fontBtn, fontPop);

            const secondRow = row('Second color', colorInput(() => color2Memory, (v) => { color2Memory = v; styleChanged(); }));
            const angleRow = row('Gradient angle', range(0, 345, 15, () => style.angle, (v) => { style.angle = v; styleChanged(); }, (v) => v + '°'));
            const angleQuick = mk('div', { class: 'cs-btns', style: 'margin-top:0' },
                                  ...[['→', 0], ['↘', 45], ['↓', 90], ['↗', 315]].map(([label, a]) =>
                                                                                      button(label, () => { style.angle = a; syncAll(); styleChanged(); }, 'small', a + '°')));
            reg(() => { secondRow.hidden = !gradientOn; angleRow.hidden = !gradientOn; angleQuick.hidden = !gradientOn; });

            const advGroup = mk('div', { class: 'cs-adv' },
                                row('Gradient', toggle(() => gradientOn, (v) => { gradientOn = v; syncAll(); styleChanged(); })),
                                secondRow, angleRow, angleQuick,
                                row('Glow color', colorInput(() => style.glowColor, (v) => { style.glowColor = v; styleChanged(); })),
                                row('Dark outline', toggle(() => style.outline, (v) => { style.outline = v; styleChanged(); })),
                                fontField);
            reg(() => { advGroup.hidden = !style.enabled; });

            const presetChips = STYLE_PRESETS.map((p) => mk('button', {
                type: 'button', class: 'cs-chip', text: p.label, style: 'color:' + p.color1,
                onclick: () => {
                    Object.assign(style, { enabled: true, color1: p.color1, color2: p.color2, angle: p.angle, glowColor: p.glowColor, outline: p.outline });
                    gradientOn = p.color1.toLowerCase() !== p.color2.toLowerCase();
                    color2Memory = p.color2;
                    glow = p.glow;
                    syncAll(); styleChanged();
                }
            }));

            const stylePane = [
                previewBox,
                section('Name color',
                        row('Color', colorInput(() => style.color1, (v) => { style.color1 = v; styleChanged(); })),
                        row('Glow', range(0, 30, 1, () => glow, (v) => { glow = v; styleChanged(); }, (v) => (v === 0 ? 'off' : String(v)))),
                        mk('div', { class: 'cs-hint', text: 'Used for your name in the game, on the leaderboard and in chat. Other client users see it the same way.' })),
                section('Presets',
                        mk('div', { class: 'cs-chips' }, ...presetChips),
                        mk('div', { class: 'cs-hint', text: 'One click sets colours, angle, glow and outline and turns the advanced style on.' })),
                section('Advanced style',
                        row('Enable advanced style', toggle(() => style.enabled, (v) => { style.enabled = v; syncAll(); styleChanged(); })),
                        mk('div', { class: 'cs-hint', text: 'Gradient, angle, glow color, outline and font. Shared with other verified client users.' }),
                        advGroup),
                section('Detect script users',
                        row('Send script marker', toggle(() => marker, (v) => { marker = v; updateDirty(); })),
                        mk('div', { class: 'cs-hint', text: 'Other client users recognize you by it and show your name style in the game. Client users who share no style appear white with a glow of 22.' })),
                mk('div', { class: 'cs-btns' }, button('Reset name style', () => {
                    style = { ...STYLE_DEFAULTS }; glow = DEFAULT_GLOW; gradientOn = true; color2Memory = STYLE_DEFAULTS.color2;
                    syncAll(); styleChanged();
                }))
            ];

            // =====================================================
            // TAB: Shortcuts
            // =====================================================
            const keyNote = mk('div', { class: 'cs-hint' });
            const verifyHint = mk('div', { class: 'cs-hint' });
            const keyButtons = {}, keyWarns = {};
            const refreshKeys = () => {
                for (const [type] of ALERT_LABELS) {
                    const code = keys[type];
                    const capturing = shortcutCapture === type;
                    keyButtons[type].textContent = capturing ? 'Press a key…' : code ? keyName(code) : 'Not assigned';
                    keyButtons[type].title = code || '';
                    keyButtons[type].classList.toggle('capturing', capturing);
                    keyWarns[type].textContent = code && GAME_KEY_CODES.test(code) ? '⚠ ' + keyName(code) + ' is often used by the game and may conflict.' : '';
                }
            };
            let refreshWsKeys = () => {};   // replaced by the Weapon Store tab below
            const cancelCapture = () => { if (shortcutCapture) { shortcutCapture = null; refreshKeys(); } refreshWsKeys(); };
            const keyRows = ALERT_LABELS.map(([type, label]) => {
                const keyBtn = mk('button', { type: 'button', class: 'cs-btn cs-key' });
                keyBtn.addEventListener('click', () => { keyNote.textContent = ''; shortcutCapture = type; refreshKeys(); refreshWsKeys(); keyBtn.focus(); });
                keyButtons[type] = keyBtn;
                keyWarns[type] = mk('div', { class: 'cs-warn' });
                return mk('div', null,
                          mk('div', { class: 'cs-row' }, mk('span', { class: 'cs-lbl', text: label }),
                             mk('span', { style: 'display:flex;gap:6px' },
                                keyBtn,
                                button('✕', () => { delete keys[type]; cancelCapture(); refreshKeys(); updateDirty(); }, 'small', 'Clear'),
                                button('Test', () => showSquadAlert({ type, username: getUsername(), message: label }), 'small', 'Show this alert locally'))),
                          keyWarns[type]);
            });
            reg(() => {
                refreshKeys();
                verifyHint.textContent = state.verified ? 'Alerts are sent to your verified squad.' : '⚠ Not verified – use /verify CODE in the chat before alerts can be sent.';
            });
            const keysPane = [
                section('Squad alert shortcuts',
                        mk('div', { class: 'cs-hint', text: 'Click a button, then press a key. Escape cancels, Backspace clears. Shortcuts only fire while no text field is focused.' }),
                        verifyHint, keyNote, ...keyRows),
                mk('div', { class: 'cs-btns' }, button('Clear all shortcuts', () => { keys = {}; cancelCapture(); refreshKeys(); updateDirty(); }))
            ];

            // =====================================================
            // TAB: Weapon Store
            // =====================================================
            const WS_KEY_DEFS = [['autoKey', 'Toggle auto-buy'], ['sellKey', 'Sell gems (hold)'], ['burstKey', 'Burst buy'], ['dumpKey', 'Delete all secondaries']];
            const wsNote = mk('div', { class: 'cs-hint' });
            const wsClash = mk('div', { class: 'cs-warn' });
            const wsKeyBtns = {}, wsKeyWarns = {};
            const wsDefaults = inv ? inv.defaults() : null;
            const weaponInfo = inv ? inv.weapons() : [];
            const wsListBox = mk('div');
            const wsCount = mk('span', { class: 'cs-hint' });
            const wsAddBtn = button('+ Add weapon', () => {
                if (!wsCfg || wsCfg.list.length >= inv.maxList) return;
                wsCfg.list.push({ id: 10, on: true });
                renderWsRows(); updateDirty();
            });

            const renderWsRows = () => {
                if (!wsCfg) return;
                const last = wsCfg.list.length - 1;
                const rows = wsCfg.list.map((item, i) => {
                    const rowEl = mk('div', { class: 'cs-wrow' + (item.on ? '' : ' off') });
                    const on = mk('input', { type: 'checkbox', checked: item.on, onchange: () => { item.on = on.checked; rowEl.classList.toggle('off', !item.on); updateDirty(); } });
                    const sel = mk('select', {
                        class: 'cs-select', 'aria-label': 'Weapon',
                        onchange: () => {
                            item.id = Number(sel.value);
                            renderWsRows(); updateDirty();
                        }
                    }, ...weaponInfo.map((w) => mk('option', { value: String(w.id), text: w.name + ' (' + w.cost + ')' })));
                    sel.value = String(item.id);
                    const swap = (a, b) => { [wsCfg.list[a], wsCfg.list[b]] = [wsCfg.list[b], wsCfg.list[a]]; renderWsRows(); updateDirty(); };
                    const up = button('▲', () => swap(i, i - 1), 'small', 'Higher priority');
                    const down = button('▼', () => swap(i, i + 1), 'small', 'Lower priority');
                    up.disabled = i === 0;
                    down.disabled = i === last;
                    rowEl.append(
                        mk('span', { class: 'cs-wrank', text: i + 1 + '.' }),
                        mk('label', { class: 'cs-switch', title: 'Enabled' }, on, mk('span')),
                        sel,
                        up, down,
                        button('✕', () => { wsCfg.list.splice(i, 1); renderWsRows(); updateDirty(); }, 'small', 'Remove'));
                    return rowEl;
                });
                if (!rows.length) rows.push(mk('div', { class: 'cs-hint', text: 'No weapons selected – auto-buy has nothing to do.' }));
                wsListBox.replaceChildren(...rows);
                wsCount.textContent = wsCfg.list.length + ' / ' + inv.maxList + ' slots';
                wsAddBtn.disabled = wsCfg.list.length >= inv.maxList;
            };

            refreshWsKeys = () => {
                if (!wsCfg) return;
                for (const [prop] of WS_KEY_DEFS) {
                    const code = wsCfg[prop];
                    const capturing = shortcutCapture === 'ws:' + prop;
                    wsKeyBtns[prop].textContent = capturing ? 'Press a key…' : code ? keyName(code) : 'Not assigned';
                    wsKeyBtns[prop].title = code || '';
                    wsKeyBtns[prop].classList.toggle('capturing', capturing);
                    wsKeyWarns[prop].textContent = code && code !== wsDefaults[prop] && GAME_KEY_CODES.test(code)
                        ? '⚠ ' + keyName(code) + ' is often used by the game and may conflict.' : '';
                }
                const clash = WS_KEY_DEFS.filter(([prop]) => wsCfg[prop] && alertTypes.some((t) => keys[t] === wsCfg[prop]));
                wsClash.textContent = clash.length
                    ? '⚠ ' + clash.map(([prop]) => keyName(wsCfg[prop])).join(', ') + ' is also a squad alert shortcut – both would fire. Reassign one of them.' : '';
            };

            // One key, one job: taking a key frees it from every other shortcut.
            const setWsKey = (prop, code) => {
                const freed = [];
                if (code) {
                    for (const [other, olabel] of WS_KEY_DEFS) if (other !== prop && wsCfg[other] === code) { wsCfg[other] = null; freed.push(olabel); }
                    for (const t of alertTypes) if (keys[t] === code) { delete keys[t]; freed.push(ALERT_LABELS.find(([x]) => x === t)[1]); }
                }
                wsCfg[prop] = code;
                wsNote.textContent = freed.length ? keyName(code) + ' was used by "' + freed.join('", "') + '" – that shortcut was cleared.' : '';
                refreshKeys(); refreshWsKeys(); updateDirty();
            };
            const finishWsCapture = (e) => {
                const prop = String(shortcutCapture).slice(3);
                shortcutCapture = null;
                if (e.code === 'Escape') refreshWsKeys();
                else if (e.code === 'Backspace' || e.code === 'Delete') { wsCfg[prop] = null; wsNote.textContent = ''; refreshWsKeys(); updateDirty(); }
                else if (prop === 'dumpKey' && (e.code === 'ShiftLeft' || e.code === 'ShiftRight')) setWsKey(prop, 'Shift'); // 'Shift' = either Shift key
                else if (!e.code || e.ctrlKey || e.altKey || e.metaKey || RESERVED_KEYS.test(e.code)) { wsNote.textContent = "That key is reserved or can't be used with Ctrl/Alt – pick another one."; refreshWsKeys(); }
                else setWsKey(prop, e.code);
            };

            const wsKeyRows = inv ? WS_KEY_DEFS.map(([prop, label]) => {
                const btn = mk('button', { type: 'button', class: 'cs-btn cs-key' });
                btn.addEventListener('click', () => { wsNote.textContent = ''; shortcutCapture = 'ws:' + prop; refreshKeys(); refreshWsKeys(); btn.focus(); });
                wsKeyBtns[prop] = btn;
                wsKeyWarns[prop] = mk('div', { class: 'cs-warn' });
                return mk('div', null,
                          mk('div', { class: 'cs-row' }, mk('span', { class: 'cs-lbl', text: label }),
                             mk('span', { style: 'display:flex;gap:6px' },
                                btn,
                                button('↺', () => { cancelCapture(); setWsKey(prop, wsDefaults[prop]); }, 'small', 'Back to default (' + keyName(wsDefaults[prop]) + ')'),
                                button('✕', () => { cancelCapture(); wsCfg[prop] = null; wsNote.textContent = ''; refreshWsKeys(); updateDirty(); }, 'small', 'Clear'))),
                          wsKeyWarns[prop]);
            }) : [];

            if (inv) reg(() => { renderWsRows(); refreshWsKeys(); });

            // Explains the "Delete all secondaries" hotkey (the key row itself comes from WS_KEY_DEFS).
            const wsDumpHint = mk('div', { class: 'cs-hint', text: 'Delete all secondaries also turns auto-buy off. With Shift it fires when you release the key – not if Enter was pressed too (Shift+Enter is the chat shortcut). Any other key fires immediately when pressed.' });

            const wsPane = !inv
                ? [section('Weapon Store', mk('div', { class: 'cs-warn', text: '⚠ The inventory module is not loaded.' }))]
                : [
                    section('Auto-buy priorities',
                            mk('div', { class: 'cs-hint', text: 'Each row is one inventory slot. Auto-buy works from the top down and buys the first enabled row that is not filled yet. Add a weapon twice to get two slots of it.' }),
                            mk('div', { class: 'cs-warn', text: inv.legacyActive() ? '⚠ The old standalone "Starblast Inventar + Item-Kauf" script is still running – disable it, otherwise purchases are sent twice.' : null }),
                            wsListBox,
                            mk('div', { class: 'cs-row' }, wsAddBtn, wsCount),
                            row('Strict priority', toggle(() => wsCfg.strict, (v) => { wsCfg.strict = v; updateDirty(); })),
                            mk('div', { class: 'cs-hint', text: 'On: if the top missing item is too expensive, auto-buy waits for it. Off: it buys the next affordable item instead.' })),
                    section('Hotkeys',
                            mk('div', { class: 'cs-hint', text: 'Click a button, then press a key. Escape cancels, Backspace clears, ↺ restores the default (' + keyName(wsDefaults.autoKey) + ' / ' + keyName(wsDefaults.sellKey) + ' / ' + keyName(wsDefaults.burstKey) + ' / ' + keyName(wsDefaults.dumpKey) + '). Hotkeys work in-game while no text field is focused. Sell gems works while the key is held down.' }),
                            wsClash, wsNote, ...wsKeyRows, wsDumpHint)
                ];

            // =====================================================
            // TAB: Backup
            // =====================================================
            const cleanStyle = (raw) => window.__squadStyle.clean(raw);
            const box = mk('textarea', {
                class: 'cs-text', rows: 9, spellcheck: 'false',
                placeholder: 'Exported settings appear here. Paste settings here and press Import.',
                style: 'width:100%;resize:vertical;font-family:monospace;font-size:11px'
            });
            const backupNote = mk('div', { class: 'cs-hint' });
            const exportAll = async () => {
                const data = JSON.stringify({ v: 2, chat, style, glow, marker, shortcuts: cleanKeys(keys), weapons: wsCfg || undefined }, null, 2);
                box.value = data;
                try { await navigator.clipboard.writeText(data); backupNote.textContent = '✅ Copied to the clipboard.'; }
                catch (_) { box.select(); backupNote.textContent = 'Copy the text above manually.'; }
            };
            const importAll = () => {
                let parsed;
                try { parsed = JSON.parse(box.value); } catch (_) { backupNote.textContent = '❌ That is not valid JSON.'; return; }
                if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) { backupNote.textContent = '❌ Unexpected format.'; return; }
                if (parsed.chat && typeof parsed.chat === 'object') chat = sanitizeSettings(parsed.chat);
                if (parsed.style && typeof parsed.style === 'object') {
                    style = cleanStyle(parsed.style);
                    glow = style.glow;
                    gradientOn = style.color1.toLowerCase() !== style.color2.toLowerCase();
                    color2Memory = gradientOn ? style.color2 : STYLE_DEFAULTS.color2;
                }
                if (typeof parsed.glow === 'number' && Number.isFinite(parsed.glow)) glow = Math.min(30, Math.max(0, Math.round(Number(parsed.glow))));
                if (typeof parsed.marker === 'boolean') marker = parsed.marker;
                if (parsed.shortcuts && typeof parsed.shortcuts === 'object') {
                    keys = {};
                    const used = new Set();
                    for (const t of alertTypes) {
                        const code = parsed.shortcuts[t];
                        if (typeof code === 'string' && /^[A-Za-z0-9]{1,20}$/.test(code) && !RESERVED_KEYS.test(code) && !used.has(code)) { keys[t] = code; used.add(code); }
                    }
                }
                if (inv && parsed.weapons && typeof parsed.weapons === 'object') {
                    wsCfg = inv.clean(parsed.weapons);
                    // a key can only have one job: the imported Weapon Store keys win
                    for (const t of alertTypes) if (keys[t] && (keys[t] === wsCfg.autoKey || keys[t] === wsCfg.sellKey || keys[t] === wsCfg.burstKey || keys[t] === wsCfg.dumpKey)) delete keys[t];
                }
                syncAll(); styleChanged(); applyChat();
                backupNote.textContent = '✅ Imported – press Save to keep it.';
            };
            const resetAll = () => {
                if (!confirm('Reset chat, name style, shortcuts and Weapon Store to their defaults?')) return;
                chat = defaultSettings(); style = { ...STYLE_DEFAULTS }; keys = {}; glow = DEFAULT_GLOW; marker = true;
                if (inv) wsCfg = inv.defaults();
                gradientOn = true; color2Memory = STYLE_DEFAULTS.color2;
                cancelCapture();
                syncAll(); styleChanged(); applyChat();
                backupNote.textContent = 'Everything reset – press Save to keep it.';
            };
            const dataPane = [
                section('Export / import',
                        mk('div', { class: 'cs-hint', text: 'Chat settings, name colour, glow, style, script marker, shortcuts and Weapon Store as one JSON text.' }),
                        box,
                        mk('div', { class: 'cs-btns' }, button('Export & copy', exportAll), button('Import', importAll)),
                        backupNote),
                section('Danger zone', mk('div', { class: 'cs-btns' }, button('Reset everything', resetAll, 'danger')))
            ];

            // =====================================================
            // Assembly
            // =====================================================
            const paneContent = { chat: chatPane, style: stylePane, keys: keysPane, weapons: wsPane, data: dataPane };
            const tabButtons = {}, panes = {};
            const selectTab = (id) => {
                lastSettingsTab = id;
                cancelCapture();
                for (const [tid] of SETTINGS_TABS) {
                    const on = tid === id;
                    tabButtons[tid].classList.toggle('active', on);
                    tabButtons[tid].setAttribute('aria-selected', String(on));
                    tabButtons[tid].tabIndex = on ? 0 : -1;
                    panes[tid].hidden = !on;
                }
                if (id !== 'style') closePop(); else drawBoard();
            };
            for (const [id, label] of SETTINGS_TABS) {
                tabButtons[id] = mk('button', { type: 'button', class: 'cs-tab', role: 'tab', id: 'cs-tab-' + id, text: label, onclick: () => selectTab(id) });
                // Panes that start with a sticky preview sit flush against the top edge.
                const paneClass = id === 'chat' || id === 'style' ? 'cs-pane has-prev' : 'cs-pane';
                panes[id] = mk('div', { class: paneClass, role: 'tabpanel', 'aria-labelledby': 'cs-tab-' + id }, ...paneContent[id]);
            }
            const tabList = mk('div', { class: 'cs-tabs', role: 'tablist' }, ...Object.values(tabButtons));
            tabList.addEventListener('keydown', (e) => {
                if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
                const ids = SETTINGS_TABS.map(([id]) => id);
                const next = ids[(ids.indexOf(lastSettingsTab) + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length];
                selectTab(next);
                tabButtons[next].focus();
                e.preventDefault();
            });

            const closeBtn = mk('button', { type: 'button', class: 'cs-x', title: 'Close (Esc)', 'aria-label': 'Close', text: '✕', onclick: () => close() });
            const win = mk('div', { id: 'chat-settings-window', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'cs-title', tabindex: '-1' },
                           mk('div', { class: 'cs-head' },
                              mk('div', { class: 'cs-title', id: 'cs-title', text: 'ANONYMOUS' }),
                              mk('div', { class: 'cs-sub', text: 'Settings' }),
                              closeBtn),
                           tabList,
                           mk('div', { class: 'cs-body' }, ...Object.values(panes)),
                           mk('div', { class: 'cs-foot' }, dirtyNote, mk('span', { style: 'flex:1' }), button('Close', () => close()), saveBtn));
            const overlay = mk('div', { id: 'chat-settings-overlay' }, win);

            // ---- Save / close ----
            const save = () => {
                style.glow = glow;
                normColors();
                chat = sanitizeSettings(chat);
                chat.nameColor = style.color1;      // chat name colour = the one name colour
                saveSettings(chat);
                state.settings = chat;
                applySettings(chat);
                storageSet(SQUAD_SHORTCUTS_KEY, JSON.stringify(cleanKeys(keys)));
                if (inv && wsCfg) {
                    if (!inv.save(wsCfg)) addSystemMessage('⚠️ Could not save the Weapon Store settings (storage full?).');
                    savedWs = inv.getConfig();
                    wsCfg = inv.getConfig();
                }
                if (bridge) bridge.set({ color: style.color1, glow, enabled: true, marker });
                let styleSaved = true;
                try { window.__squadStyle.save({ ...style }); } catch (_) { styleSaved = false; }
                savedChat = { ...chat };
                savedKeys = cleanKeys(keys);
                savedGlow = glow;
                savedMarker = marker;
                if (styleSaved) savedStyle = { ...style };
                if (!styleSaved) {
                    selectTab('style');
                    addSystemMessage('⚠️ Could not save the name style (storage full?).');
                    updateDirty();
                    return;
                }
                addSystemMessage('✅ Settings saved successfully!');
                close(true);
            };
            saveBtn.addEventListener('click', save);

            const onDocKey = (e) => {
                if (!overlay.isConnected) return;
                // Capturing a shortcut: nothing may reach the game or other handlers.
                if (shortcutCapture) {
                    // Modifier keys alone are ignored – except Shift for "delete all secondaries", where Shift itself is the key.
                    const shiftForDump = shortcutCapture === 'ws:dumpKey' && (e.code === 'ShiftLeft' || e.code === 'ShiftRight');
                    if (/^(Shift|Control|Alt|Meta)(Left|Right)$/.test(e.code) && !shiftForDump) return;
                    e.preventDefault(); e.stopImmediatePropagation();
                    if (String(shortcutCapture).startsWith('ws:')) { finishWsCapture(e); return; }
                    const type = shortcutCapture;
                    shortcutCapture = null;
                    if (e.code === 'Escape') { /* cancel */ }
                    else if (e.code === 'Backspace' || e.code === 'Delete') delete keys[type];
                    else if (!e.code || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || RESERVED_KEYS.test(e.code)) keyNote.textContent = 'That key is reserved or needs a modifier – pick another one.';
                    else {
                        for (const other of alertTypes) if (other !== type && keys[other] === e.code) delete keys[other];
                        keys[type] = e.code;
                        // the Weapon Store hotkeys must not share this key
                        if (wsCfg) for (const [prop, olabel] of WS_KEY_DEFS) if (wsCfg[prop] === e.code) { wsCfg[prop] = null; keyNote.textContent = keyName(e.code) + ' was used by the Weapon Store "' + olabel + '" – that hotkey was cleared.'; }
                    }
                    refreshKeys(); refreshWsKeys(); updateDirty();
                    return;
                }
                if (e.key === 'Escape') {
                    e.preventDefault(); e.stopPropagation();
                    if (popOpen) closePop(); else close();
                    return;
                }
                if (e.key === 'Tab') {
                    const items = [...win.querySelectorAll('button,input,select,textarea')]
                    .filter((n) => !n.disabled && n.type !== 'file' && n.tabIndex >= 0 && n.offsetParent !== null);
                    if (!items.length) return;
                    const i = items.indexOf(document.activeElement);
                    if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
                    else if (!e.shiftKey && (i === -1 || i === items.length - 1)) { e.preventDefault(); items[0].focus(); }
                }
            };

            const close = (force) => {
                if (!force && isDirty() && !confirm('Discard unsaved changes?')) return;
                document.removeEventListener('keydown', onDocKey, true);
                if (fontIO) fontIO.disconnect();
                shortcutCapture = null;
                closeSettingsWindow = null;
                state.settings = savedChat;     // drops any unsaved live preview
                overlay.remove();
                applySettings(state.settings);
            };

            // Keys typed inside the window must not reach the game.
            ['keydown', 'keyup', 'keypress'].forEach((t) => overlay.addEventListener(t, (e) => e.stopPropagation()));
            let downOnBackdrop = false;
            overlay.addEventListener('mousedown', (e) => { downOnBackdrop = e.target === overlay; });
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay && downOnBackdrop) { close(); return; }
                if (popOpen && !fontPop.contains(e.target) && !fontBtn.contains(e.target)) closePop();
            });

            document.body.appendChild(overlay);
            document.addEventListener('keydown', onDocKey, true);
            closeSettingsWindow = close;

            syncAll();
            chatPreview();
            stylePreview();
            updateDirty();
            selectTab(lastSettingsTab);
            win.focus();
        }

        // Lets the ANONYMOUS panel (module 1) open this window, also from the menu.
        window.__openAnonSettings = (tab) => {
            if (tab && SETTINGS_TABS.some(([id]) => id === tab)) lastSettingsTab = tab;
            if (!document.body) return;
            if ($('chat-settings-overlay') && closeSettingsWindow) return;
            openSettingsWindow();
        };

// ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Menü-Hintergrund (Falling Code)
        // ║ Datei: 06_chat/wallpaper.js    Bereich: Chat
        // ║ Animierter Hintergrund im Hauptmenü: Code-Regen in 3 Tiefenebenen mit
        // ║ Maus-Parallax und Glow, rotierende HUD-Ringe, Ringwelle die den Regen
        // ║ aufhellt, Partikel, Glitch, Vignette, Scanlines und Filmkorn.
        // ║
        // ║ Wird von anderen Blöcken benutzt:
        // ║   initWallpaper  ← chat-start.js
        // ║
        // ║ Liest (andere Bereiche):
        // ║   window.module.exports.settings  (Spielstatus: läuft gerade ein Spiel?)
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   setzt:  window.__anonWallpaper  { show, hide, config }
        // ╚══════════════════════════════════════════════════════════════════════

        // Falling-code backdrop for the welcome menu (client theme). Sits above the game's
        // 3D menu scene (z-index 1) but under the menu UI (#overlay z-index 2); never over gameplay.
        function initWallpaper() {
            if (window.__anonWallpaper) return;

            // ── Einstellungen: einzelne Effekte lassen sich hier an/aus schalten ──────────
            // (auch live über window.__anonWallpaper.config.glitch = false; usw.)
            const CFG = {
                rain: true,        // Code-Regen (3 Ebenen)
                rings: true,       // rotierende HUD-Ringe in der Mitte
                wave: true,        // Ringwelle von der Mitte nach außen, hellt den Regen auf
                particles: true,   // schwebende Lichtpunkte
                glitch: true,      // kurze Glitch-Streifen in Abständen
                grain: true,       // feines Filmkorn
                parallax: true     // Ebenen folgen leicht der Maus
            };

            const canvas = document.createElement('canvas');
            canvas.id = 'anon-wallpaper';
            canvas.style.cssText = 'position:fixed;inset:0;z-index:1;pointer-events:none;display:none;opacity:0;transition:opacity .5s ease';
            (document.body || document.documentElement).appendChild(canvas);
            const g = canvas.getContext('2d', { alpha: false });

            const GLYPHS = Array.from('アカサタナハマヤラワ0123456789ｱｶｻﾀﾅﾊﾏｦｲｸｹｺﾆﾎﾐﾑﾒ<>{}[]/\\=+*#:.|-');
            const NG = GLYPHS.length;
            const FONT = "'Courier New',monospace";
            const TAU = Math.PI * 2;
            const rnd = Math.random;

            // Drei Tiefenebenen: hinten klein/dunkel/langsam, vorne groß/hell/schnell mit Glow.
            // colors = [Kopf, nahe am Kopf, Schweif]
            const LAYERS = [
                { scale: 0.62, alpha: 0.42, speed: [55, 105],  len: [14, 30], fill: 0.80, par: 8,  glow: 0,    colors: ['#a6ffe6', '#22d6a2', '#0b8f6d'] },
                { scale: 0.86, alpha: 0.70, speed: [110, 190], len: [12, 26], fill: 0.62, par: 16, glow: 0.45, colors: ['#dcfff2', '#46ffb0', '#00c46f'] },
                { scale: 1.18, alpha: 1.00, speed: [200, 330], len: [8, 20],  fill: 0.42, par: 30, glow: 0.9,  colors: ['#ffffff', '#7dffc4', '#00e47c'] }
            ];

            const WAVE_DUR = 6.5;   // Sekunden, bis die Welle den Rand erreicht
            const WAVE_PAUSE = [7, 10]; // Pause zwischen zwei Wellen (Sekunden, min/max)

            let vw = 0, vh = 0, dpr = 1, quality = 2, waveBand = 80;
            let visible = false, raf = 0, hideTimer = 0, resizeTimer = 0;
            let lastTs = 0, t = 0, fpsEma = 0.016, fpsCount = 0;
            let bgCache = null, overlay = null, noisePat = null;
            let layerAtlas = [], streams = [], motes = [], waves = [];
            let nextWave = 0, nextGlitch = 0, glitchUntil = 0;
            const pm = { x: 0, y: 0, tx: 0, ty: 0 };

            // ── Wiederverwendbare Sprites (einmal gezeichnet, dann nur noch kopiert = schnell) ──
            function makeGlow(rgb) {
                const c = document.createElement('canvas'); c.width = c.height = 64;
                const x = c.getContext('2d');
                const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
                gr.addColorStop(0, 'rgba(' + rgb + ',1)');
                gr.addColorStop(0.25, 'rgba(' + rgb + ',.45)');
                gr.addColorStop(1, 'rgba(' + rgb + ',0)');
                x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
                return c;
            }
            const glowG = makeGlow('120,255,190');
            const glowC = makeGlow('90,230,255');
            const noiseTile = (() => {
                const c = document.createElement('canvas'); c.width = c.height = 128;
                const x = c.getContext('2d');
                const id = x.createImageData(128, 128), d = id.data;
                for (let i = 0; i < d.length; i += 4) { const v = (rnd() * 255) | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
                x.putImageData(id, 0, 0);
                return c;
            })();

            // Glyphen-Atlas: alle Zeichen in 3 Farbstufen vorab gerendert (Kopf mit Glow, Übergang, Schweif).
            function buildAtlas(layer, fs) {
                const padPx = Math.ceil(fs * 0.75);
                const cell = Math.ceil(fs + padPx * 2);
                const px = Math.ceil(cell * dpr);
                const k = px / cell;
                const perRow = 16, total = NG * 3, rows = Math.ceil(total / perRow);
                const c = document.createElement('canvas');
                c.width = perRow * px; c.height = rows * px;
                const x = c.getContext('2d');
                x.scale(k, k);
                x.font = fs + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle';
                for (let s = 0; s < 3; s++) {
                    x.fillStyle = layer.colors[s];
                    x.shadowColor = s === 0 ? '#00ff88' : s === 1 ? 'rgba(0,255,136,.6)' : 'transparent';
                    x.shadowBlur = (s === 0 ? fs * layer.glow : s === 1 ? fs * layer.glow * 0.35 : 0) * k;
                    for (let i = 0; i < NG; i++) {
                        const idx = s * NG + i;
                        x.fillText(GLYPHS[i], (idx % perRow) * cell + cell / 2, Math.floor(idx / perRow) * cell + cell / 2);
                    }
                }
                return { img: c, cell: cell, px: px, perRow: perRow, fs: fs, step: Math.round(fs * 1.05) };
            }

            // Hintergrund: tiefer Farbverlauf + feines Raster (wird nur bei Größenänderung neu gezeichnet).
            function buildBackground() {
                bgCache = document.createElement('canvas');
                bgCache.width = canvas.width; bgCache.height = canvas.height;
                const x = bgCache.getContext('2d');
                x.scale(canvas.width / vw, canvas.height / vh);
                const cx = vw * 0.5, cy = vh * 0.45;
                const gr = x.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(vw, vh) * 0.62);
                gr.addColorStop(0, '#08201a'); gr.addColorStop(0.45, '#040e0b'); gr.addColorStop(1, '#010303');
                x.fillStyle = gr; x.fillRect(0, 0, vw, vh);
                const gs = 56;
                x.lineWidth = 1;
                for (let i = 0, p = 0; p <= vw; p += gs, i++) {
                    x.strokeStyle = i % 4 === 0 ? 'rgba(0,255,150,0.05)' : 'rgba(0,255,150,0.022)';
                    x.beginPath(); x.moveTo(p + 0.5, 0); x.lineTo(p + 0.5, vh); x.stroke();
                }
                for (let i = 0, p = 0; p <= vh; p += gs, i++) {
                    x.strokeStyle = i % 4 === 0 ? 'rgba(0,255,150,0.05)' : 'rgba(0,255,150,0.022)';
                    x.beginPath(); x.moveTo(0, p + 0.5); x.lineTo(vw, p + 0.5); x.stroke();
                }
            }

            // Overlay: Vignette + feine Scanlines (liegt über allem).
            function buildOverlay() {
                overlay = document.createElement('canvas');
                overlay.width = canvas.width; overlay.height = canvas.height;
                const x = overlay.getContext('2d');
                x.scale(canvas.width / vw, canvas.height / vh);
                const cx = vw / 2, cy = vh / 2;
                const gr = x.createRadialGradient(cx, cy, Math.min(vw, vh) * 0.3, cx, cy, Math.hypot(vw, vh) * 0.58);
                gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0.8)');
                x.fillStyle = gr; x.fillRect(0, 0, vw, vh);
                x.fillStyle = 'rgba(0,0,0,0.16)';
                for (let y = 0; y < vh; y += 3) x.fillRect(0, y, vw, 1);
            }

            function resetStream(s, l, a, initial) {
                s.len = (l.len[0] + rnd() * (l.len[1] - l.len[0])) | 0;
                s.v = (l.speed[0] + rnd() * (l.speed[1] - l.speed[0])) * Math.max(0.7, vh / 1080);
                s.chars = new Uint8Array(s.len);
                for (let i = 0; i < s.len; i++) s.chars[i] = (rnd() * NG) | 0;
                s.y = initial ? rnd() * (vh + s.len * a.step * 0.6) : -rnd() * a.step * 4;
                s.delay = initial ? 0 : rnd() * 2.5;
                s.mt = rnd() * 0.1; s.ht = 0;
            }

            function layout() {
                const dd = window.devicePixelRatio || 1;
                dpr = quality >= 2 ? Math.min(dd, 2) : quality === 1 ? Math.min(dd, 1.5) : 1;
                vw = innerWidth; vh = innerHeight;
                canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
                g.setTransform(dpr, 0, 0, dpr, 0, 0);
                buildBackground(); buildOverlay();
                noisePat = g.createPattern(noiseTile, 'repeat');
                waveBand = Math.max(70, Math.min(vw, vh) * 0.09);

                const base = Math.max(12, Math.round(vw / 85));
                const density = [0.5, 0.75, 1][quality];
                layerAtlas = LAYERS.map(l => buildAtlas(l, Math.max(8, Math.round(base * l.scale))));
                streams = LAYERS.map((l, li) => {
                    const a = layerAtlas[li], arr = [], colW = a.fs * 0.95;
                    for (let x = -l.par - a.fs; x < vw + l.par + a.fs; x += colW) {
                        if (rnd() > l.fill * density) continue;
                        const s = { x: x + colW / 2 };
                        resetStream(s, l, a, true);
                        arr.push(s);
                    }
                    return arr;
                });

                motes = [];
                const nm = [20, 40, 70][quality];
                for (let i = 0; i < nm; i++) {
                    motes.push({
                        x: rnd() * vw, y: rnd() * vh, vy: -(6 + rnd() * 22), dx: 4 + rnd() * 10,
                        r: 0.6 + rnd() * 1.6, ph: rnd() * TAU, sp: 0.8 + rnd() * 2, a: 0.4 + rnd() * 0.6,
                        cyan: rnd() < 0.22, z: 0.3 + rnd() * 0.7
                    });
                }
            }

            // Mittelpunkt für Ringe und Ringwelle (folgt leicht der Maus)
            function centerX() { return vw / 2 - pm.x * 12; }
            function centerY() { return vh * 0.5 - pm.y * 8; }

            function updateWaves() {
                if (nextWave === 0) nextWave = t + 1.5;
                if (t >= nextWave) {
                    waves.push({ t0: t, r: 0, str: 1 });
                    nextWave = t + WAVE_PAUSE[0] + rnd() * (WAVE_PAUSE[1] - WAVE_PAUSE[0]);
                }
                const rMax = Math.hypot(vw, vh) * 0.55;
                for (let i = waves.length - 1; i >= 0; i--) {
                    const w = waves[i], p = (t - w.t0) / WAVE_DUR;
                    if (p >= 1) { waves.splice(i, 1); continue; }
                    w.r = rMax * p * (2 - p);          // startet schnell, läuft sanft aus
                    w.str = Math.pow(1 - p, 0.9);      // wird zum Rand hin schwächer
                }
            }

            function drawWaves() {
                if (!waves.length) return;
                const cx = centerX(), cy = centerY();
                g.save();
                g.globalCompositeOperation = 'lighter';
                for (let i = 0; i < waves.length; i++) {
                    const w = waves[i];
                    const r0 = Math.max(0, w.r - waveBand * 0.8), r1 = w.r + waveBand * 0.8;
                    const gr = g.createRadialGradient(cx, cy, r0, cx, cy, r1);
                    gr.addColorStop(0, 'rgba(0,255,160,0)');
                    gr.addColorStop(0.5, 'rgba(0,255,160,' + (0.16 * w.str).toFixed(3) + ')');
                    gr.addColorStop(1, 'rgba(0,255,160,0)');
                    g.fillStyle = gr;
                    g.fillRect(0, 0, vw, vh);
                    g.strokeStyle = 'rgba(150,255,215,' + (0.32 * w.str).toFixed(3) + ')';
                    g.lineWidth = 1.5;
                    g.beginPath(); g.arc(cx, cy, w.r, 0, TAU); g.stroke();
                }
                g.restore();
            }

            function updateStreams(dt) {
                for (let li = 0; li < streams.length; li++) {
                    const l = LAYERS[li], a = layerAtlas[li], arr = streams[li];
                    for (let i = 0; i < arr.length; i++) {
                        const s = arr[i];
                        if (s.delay > 0) { s.delay -= dt; continue; }
                        s.y += s.v * dt;
                        if (s.y - s.len * a.step > vh) { resetStream(s, l, a, false); continue; }
                        s.mt -= dt;
                        if (s.mt <= 0) { s.chars[(rnd() * s.len) | 0] = (rnd() * NG) | 0; s.mt = 0.03 + rnd() * 0.09; }
                        s.ht -= dt;
                        if (s.ht <= 0) { s.chars[0] = (rnd() * NG) | 0; s.ht = 0.07 + rnd() * 0.08; }
                    }
                }
            }

            function drawRain() {
                const nw = waves.length, wcx = centerX(), wcy = centerY();
                for (let li = 0; li < streams.length; li++) {
                    const l = LAYERS[li], a = layerAtlas[li], arr = streams[li];
                    const ox = -pm.x * l.par, oy = -pm.y * l.par * 0.5;
                    const half = a.cell / 2, step = a.step, px = a.px, per = a.perRow, img = a.img, cell = a.cell;
                    for (let i = 0; i < arr.length; i++) {
                        const s = arr[i];
                        if (s.delay > 0) continue;
                        const cxs = s.x + ox, x = cxs - half, len = s.len;
                        for (let k = 0; k < len; k++) {
                            const y = s.y - k * step + oy;
                            if (y < -step) break;
                            if (y > vh + step) continue;
                            const f = 1 - k / len;
                            let al = k === 0 ? l.alpha : Math.min(1, f * f * 1.1) * l.alpha;

                            // Ringwelle: Zeichen im Bereich der Welle leuchten heller auf
                            let boost = 0;
                            if (nw) {
                                const dx = cxs - wcx, dy = y - wcy;
                                const dist = Math.sqrt(dx * dx + dy * dy);
                                for (let w = 0; w < nw; w++) {
                                    const d = Math.abs(dist - waves[w].r);
                                    if (d < waveBand) {
                                        const b = 1 - d / waveBand, v = b * b * waves[w].str;
                                        if (v > boost) boost = v;
                                    }
                                }
                                if (boost > 0) al = Math.min(1, al + boost * 0.6);
                            }

                            if (al < 0.025) continue;
                            let st = k === 0 ? 0 : k < 4 ? 1 : 2;
                            if (boost > 0.75) st = 0; else if (boost > 0.4 && st > 1) st = 1;
                            const idx = st * NG + s.chars[k];
                            g.globalAlpha = al;
                            g.drawImage(img, (idx % per) * px, ((idx / per) | 0) * px, px, px, x, y - half, cell, cell);
                        }
                    }
                }
                g.globalAlpha = 1;
            }

            function drawBreath() {
                const pulse = 0.5 + 0.5 * Math.sin(t * 0.5);
                const w = vw * 0.95, h = vh * 0.95;
                g.save();
                g.globalCompositeOperation = 'lighter';
                g.globalAlpha = 0.05 + 0.04 * pulse;
                g.drawImage(glowG, vw / 2 - w / 2 - pm.x * 18, vh * 0.48 - h / 2 - pm.y * 12, w, h);
                g.restore();
            }

            function drawRings() {
                const R = Math.min(vw, vh) * 0.33;
                g.save();
                g.globalCompositeOperation = 'lighter';
                g.translate(centerX(), centerY());
                g.strokeStyle = 'rgba(0,255,150,0.05)'; g.lineWidth = 1;
                g.beginPath(); g.arc(0, 0, R * 1.18, 0, TAU); g.stroke();

                g.save(); g.rotate(t * 0.06); g.setLineDash([3, 9]);
                g.strokeStyle = 'rgba(0,255,150,0.15)'; g.lineWidth = 1.2;
                g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.restore();

                g.save(); g.rotate(-t * 0.045);
                const r2 = R * 0.93, circ = TAU * r2;
                g.setLineDash([1.4, circ / 120 - 1.4]);
                g.strokeStyle = 'rgba(0,255,150,0.08)'; g.lineWidth = 8;
                g.beginPath(); g.arc(0, 0, r2, 0, TAU); g.stroke(); g.restore();

                g.save(); g.rotate(t * 0.18);
                g.strokeStyle = 'rgba(120,255,200,0.2)'; g.lineWidth = 2.2;
                for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, 0, R * 0.8, i * TAU / 3, i * TAU / 3 + 0.6); g.stroke(); }
                g.restore();

                g.save(); g.rotate(-t * 0.3);
                g.strokeStyle = 'rgba(90,230,255,0.14)'; g.lineWidth = 1.6;
                for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(0, 0, R * 0.66, i * Math.PI, i * Math.PI + 1.1); g.stroke(); }
                g.restore();
                g.restore();
            }

            function drawMotes(dt) {
                g.save();
                g.globalCompositeOperation = 'lighter';
                for (let i = 0; i < motes.length; i++) {
                    const m = motes[i];
                    m.y += m.vy * dt;
                    m.x += Math.sin(t * 0.6 + m.ph) * m.dx * dt;
                    if (m.y < -20) { m.y = vh + 20; m.x = rnd() * vw; }
                    const tw = 0.5 + 0.5 * Math.sin(t * m.sp + m.ph);
                    g.globalAlpha = (0.15 + 0.7 * tw) * m.a;
                    const s = m.r * 7;
                    g.drawImage(m.cyan ? glowC : glowG, m.x - pm.x * 20 * m.z - s / 2, m.y - s / 2, s, s);
                }
                g.restore();
            }

            function drawGlitch() {
                if (nextGlitch === 0) nextGlitch = t + 4 + rnd() * 4;
                if (t >= nextGlitch && t > glitchUntil) {
                    glitchUntil = t + 0.12 + rnd() * 0.16;
                    nextGlitch = glitchUntil + 6 + rnd() * 9;
                }
                if (t > glitchUntil) return;
                const k = canvas.width / vw, n = 2 + ((rnd() * 3) | 0);
                try {
                    for (let i = 0; i < n; i++) {
                        const h = 4 + rnd() * 34, y = rnd() * (vh - h), dx = (rnd() - 0.5) * 70;
                        g.drawImage(canvas, 0, y * k, canvas.width, h * k, dx, y, vw, h);
                        g.fillStyle = rnd() < 0.5 ? 'rgba(0,255,200,0.07)' : 'rgba(255,60,120,0.05)';
                        g.fillRect(0, y, vw, h);
                    }
                } catch (e) { CFG.glitch = false; }
            }

            function frame(ts) {
                raf = requestAnimationFrame(frame);
                if (document.hidden) { lastTs = 0; return; }
                if (!lastTs) { lastTs = ts; return; }
                const raw = (ts - lastTs) / 1000;
                lastTs = ts;
                const dt = Math.min(raw, 0.05);
                t = ts / 1000;

                // Automatische Qualitätsanpassung: läuft es auf dem Rechner zu langsam, wird der Hintergrund schlanker.
                if (raw < 0.1) { fpsEma += (raw - fpsEma) * 0.05; fpsCount++; }
                if (fpsCount > 120 && fpsEma > 0.027 && quality > 0) {
                    quality--; fpsCount = 0; fpsEma = 0.016; layout(); return;
                }

                const kk = Math.min(1, dt * 3);
                pm.x += ((CFG.parallax ? pm.tx : 0) - pm.x) * kk;
                pm.y += ((CFG.parallax ? pm.ty : 0) - pm.y) * kk;

                g.globalCompositeOperation = 'source-over';
                g.globalAlpha = 1;
                g.drawImage(bgCache, 0, 0, vw, vh);
                drawBreath();
                if (CFG.rings) drawRings();
                if (CFG.wave) { updateWaves(); drawWaves(); } else if (waves.length) waves = [];
                if (CFG.rain) { updateStreams(dt); drawRain(); }
                if (CFG.particles) drawMotes(dt);
                if (CFG.glitch && quality > 0) drawGlitch();
                g.drawImage(overlay, 0, 0, vw, vh);
                if (CFG.grain && quality > 0 && noisePat) {
                    g.save();
                    g.translate((rnd() * 128) | 0, (rnd() * 128) | 0);
                    g.globalAlpha = 0.045;
                    g.fillStyle = noisePat;
                    g.fillRect(-128, -128, vw + 128, vh + 128);
                    g.restore();
                }
            }

            function show() {
                if (visible) return;
                visible = true;
                clearTimeout(hideTimer);
                canvas.style.display = 'block';
                waves = []; nextWave = 0; nextGlitch = 0; glitchUntil = 0;
                layout();
                void canvas.offsetWidth;
                canvas.style.opacity = '1';
                if (!raf) { lastTs = 0; raf = requestAnimationFrame(frame); }
            }
            function hide() {
                if (!visible) return;
                visible = false;
                canvas.style.opacity = '0';
                hideTimer = setTimeout(() => {
                    if (visible) return;
                    canvas.style.display = 'none';
                    if (raf) { cancelAnimationFrame(raf); raf = 0; }
                }, 220);
            }

            // The welcome menu form is only on screen in the menu (hidden during gameplay),
            // so its visibility is the reliable gate: the wallpaper never covers a live game.
            // Läuft gerade ein Spiel (Survival/Team/...)? Dann auch der Todesbildschirm: kein Hintergrund.
            function inGame() {
                const s = window.module && window.module.exports && window.module.exports.settings;
                if (!s) return false;
                for (const key in s) {
                    const c = s[key];
                    if (c && c.mode && c.mode.id && c.mode.id !== 'welcome' && c.mode.game_info) return true;
                }
                return false;
            }
            function inMenu() {
                const c = document.getElementById('content');
                if (!c) return false;
                const r = c.getBoundingClientRect();
                if (!(r.width > 0 && r.height > 0 && getComputedStyle(c).visibility !== 'hidden')) return false;
                return !inGame();
            }

            addEventListener('resize', () => {
                if (!visible) return;
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(layout, 120);
            });
            addEventListener('mousemove', e => {
                pm.tx = (e.clientX / (vw || innerWidth)) * 2 - 1;
                pm.ty = (e.clientY / (vh || innerHeight)) * 2 - 1;
            }, { passive: true });
            setInterval(() => { inMenu() ? show() : hide(); }, 400);
            if (inMenu()) show();
            window.__anonWallpaper = { show, hide, config: CFG };
        }

        // ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Chat-Start/Stop + Menü-Eintrag
        // ║ Datei: 06_chat/chat-start.js    Bereich: Chat
        // ║ Menü-Option „Survival/Team Chat“ einhängen, Spielstart erkennen, Chat starten/stoppen.
        // ║
        // ║ Braucht aus anderen Blöcken (gleicher Bereich, gleicher Scope):
        // ║   chat-core.js: $, isChatEnabled, state, storageGet
        // ║   chat-settings.js: applySettings, loadSettings
        // ║   server-connection.js: connectToServer, disconnectFromServer
        // ║   chatbox.js: bindGlobalKeys, createChatbox, removeChatbox, setupInputEvents
        // ║   chat-layout.js: applySavedChatboxConfig
        // ║   wallpaper.js: initWallpaper
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   nutzt:  window.__anonWallpaper
        // ╚══════════════════════════════════════════════════════════════════════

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

    // ▓▓▓ BEREICH: Ally-Radar (eigener Scope) ▓▓▓
    (function () {

// ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Ally-Radar
        // ║ Datei: 07_ally-radar/radar.js    Bereich: Ally-Radar
        // ║ Zeichnet Verbündete auf dem Radar/der Karte (Positionen vom Server, Glättung, Masken).
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   setzt:  window.__radarPkt, window.__radarPktT, window.__radarPktSource, window.__radarNormalHookInstalled, window.__squadOwnGid, window.AllyRadar
        // ║   nutzt:  window.__squadStyle, window.__sendAllyPos, window.__allyEdgeArrows
        // ║           (window.__allyEdgeArrows: true/false, gesetzt vom Chat/Socket-Block aus dem
        // ║            Server-Event 'radarSettings' { edgeArrows }; fehlt der Wert, gilt true)
        // ╚══════════════════════════════════════════════════════════════════════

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
        // Longest interpolation delay for the game's radar packets. If their gaps need more than this,
        // the marker would freeze and then jump, so the server positions are used instead.
        const NATIVE_BUF_MAX = 600;
        let markerSource = 'native';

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
            if (Number.isInteger(gid) && gid >= 0 && gid <= 255 && window.__squadOwnGid !== gid) {
                window.__squadOwnGid = gid;
                // The server pairs your style with your game id: send it again as soon as the id is known.
                window.dispatchEvent(new Event('squad-name-changed'));
            }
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
            ctx.save();
            const nameStyle = id ? window.__squadStyle.byId(id) : window.__squadStyle.byName(str);
            const styled = !!(nameStyle && nameStyle.enabled);
            ctx.font = styled && nameStyle.font !== 'game' ? 'bold 11px "' + nameStyle.font + '", sans-serif' : "11px Play, Arial, sans-serif";
            ctx.textAlign = "center";
            ctx.lineJoin = "round";
            ctx.lineWidth = 3;
            ctx.strokeStyle = "rgba(0,0,0,.8)";
            ctx.strokeText(str, x, y);
            if (styled) {
                const width = ctx.measureText(str).width;
                ctx.fillStyle = window.__squadStyle.textFill(ctx, x, y, width, 11, 'center', nameStyle);
                if (nameStyle.glow > 0) { ctx.shadowColor = nameStyle.glowColor; ctx.shadowBlur = nameStyle.glow; }
            } else ctx.fillStyle = color;
            ctx.fillText(str, x, y);
            ctx.restore();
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
            const edgeArrows = window.__allyEdgeArrows !== false;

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
            const nativeMaxGap = nativeGaps.length ? Math.max.apply(null, nativeGaps) : 150;
            const nativeBuf = Math.max(80, Math.min(NATIVE_BUF_MAX, nativeMaxGap * 1.15));
            // Slow radar packets (gaps above ~520 ms) cannot be followed smoothly: use the server positions then.
            const useNative = nativeMaxGap * 1.15 <= NATIVE_BUF_MAX;
            markerSource = useNative ? 'native' : 'server';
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

                // Rand-Pfeile sind per Server-Env SHOW_ALLY_ARROWS schaltbar; Radar/Minimap bleibt immer an.
                if (edgeArrows && (Math.abs(nx) > 1 || Math.abs(ny) > 1)) {
                    const k = 1 / Math.max(Math.abs(nx), Math.abs(ny));
                    const ex = nx * k, ey = ny * k;
                    arrow(cx + ex * (cx - EDGE), cy + ey * (cy - EDGE), Math.atan2(ey, ex), color, a.name, id);
                }

                // Minimap: follow the fresh native radar position (zero network delay),
                // smoothed by interpolating its samples so the marker never freezes then jumps.
                if (hd && gr && mp) {
                    let anx, any;
                    const ns = a.nsamples;
                    if (useNative && ns && ns.length >= 2 && now - ns[ns.length - 1].t < 1200) {
                        const np = nativeAt(ns, now - nativeBuf);
                        anx = np.x; any = np.y;
                    } else {
                        anx = a.x / self.io; any = a.y / self.io;
                    }
                    const ux = wrap1(anx - mp.x) * self.zoom, uy = wrap1(any - mp.y) * self.zoom;
                    // Edge arrows off (SHOW_ALLY_ARROWS=false): an ally outside the radar range disappears
                    // instead of sticking to the radar border, so its direction is not revealed.
                    if (!edgeArrows && (Math.abs(ux) > MAP_CLAMP || Math.abs(uy) > MAP_CLAMP)) continue;
                    let lx = Math.max(-MAP_CLAMP, Math.min(MAP_CLAMP, ux));
                    let ly = Math.max(-MAP_CLAMP, Math.min(MAP_CLAMP, uy));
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
                    alliesMatchedToNativeRadar: nativeMatches, pageHidden: document.hidden,
                    edgeArrows: window.__allyEdgeArrows !== false, markerSource };
        }

        window.AllyRadar = { report, drop, tag, help, diagnostics };
        requestAnimationFrame(tick);
    })();

    // ▓▓▓ BEREICH: Inventar (eigener Scope) ▓▓▓
    // MODULE 4: Inventory + Weapon Store (auto-buy, sell gems)
    // Fed by Module 1's WebSocket hook (window.__anonInv); configured in the
    // "Weapon Store" tab of the settings window (Module 2).
    (function () {

// ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Inventar + Weapon-Store (Auto-Buy, Gems verkaufen, Shift = alles löschen + Skills kaufen)
        // ║ Datei: 08_inventory/inventory.js    Bereich: Inventar
        // ║ Liest das Inventar aus den Spielpaketen, Auto-Buy-Liste, Schnellkauf, Gems verkaufen.
        // ║ Hotkey "alle Secondaries löschen" (Config-Feld dumpKey, Standard Shift, im Einstellungsfenster
        // ║      umbelegbar): löscht alle Secondaries (Raketen, Minen, Drohnen) und schaltet Auto-Buy aus.
        // ║      Nur bei SHIFT: Auslösung beim LOSLASSEN, und nicht wenn Enter dabei gedrückt wurde
        // ║      (Shift+Enter = Chat). Jede andere Taste löst sofort beim Drücken aus.
        // ║      dumpKey: 'Shift' = beide Shift-Tasten, sonst ein Tastencode, null = nicht belegt.
        // ║ NEU: Dieselbe Auslösung kauft zusätzlich Ship-Skills (Tasten 1-8, je 6 Stufen) in fester Reihenfolge,
        // ║      alle Tastendrücke verteilt auf SKILL_WINDOW_MS (~0,45 s). Das Skript kennt den Gem-Stand nicht:
        // ║      es drückt immer alle 48 Tasten in Prioritätsreihenfolge, das Spiel ignoriert, was nicht bezahlbar
        // ║      oder schon voll ist. Reihenfolge: Bullet Regen/Damage, Ship Speed, Agility/Bullet Capacity,
        // ║      Live Capacity/Live Regen, Bullet Speed. Abschaltbar mit SKILL_BUY_ENABLED = false.
        // ║
        // ║ Schnittstellen über window (Brücken zu anderen Bereichen):
        // ║   setzt:  window.__anonInv   (NEU darin: buySkills)
        // ║   liest:  window.sbAuto      (nur für legacyActive)
        // ║           DOM #chat-settings-overlay (Einstellungsfenster offen -> Hotkeys pausieren)
        // ║           document.onkeydown (NEU: Tastenhandler des Spiels, wird für die Skill-Upgrades mit
        // ║                               künstlichen Events {keyCode, altKey:false, preventDefault} aufgerufen)
        // ║ Nachrichten ans Spiel: BUY_NAME (Kauf), start_transfer / end_transfer (Gems),
        // ║           REMOVE_NAME (Waffe löschen, Name muss einmalig eingetragen werden)
        // ║ localStorage: anonWeaponStoreV1 (Config), anonWeaponRemoveV1 (Lösch-Nachricht)
        // ╚══════════════════════════════════════════════════════════════════════

        'use strict';

        // The game's (obfuscated) "buy item" message name. It can change with game updates.
        const BUY_NAME = 'afhy!rru';
        const STORAGE_KEY = 'anonWeaponStoreV1';

        // The game's "remove weapon" message (the trash button), found with __anonInv.sniff(true):
        //   {"name":"remove_weapon","data":{"index":0}}
        // If a game update changes it: __anonInv.sniff(true), click a trash button, then
        // __anonInv.setRemove('<name>', '<field>')   (field = null if "data" is the bare slot index).
        // A value saved with setRemove() wins over these defaults.
        const REMOVE_NAME = 'remove_weapon';
        const REMOVE_FIELD = 'index';
        const REMOVE_STORAGE_KEY = 'anonWeaponRemoveV1';
        const REMOVE_GAP_MS = 60;      // gap between two removals of one sweep
        const DUMP_WINDOW_MS = 1200;   // after Shift is released: new inventory packets are swept too, buying stays blocked

        // Ship skills: the game's keys 1-8 (keyCodes 49-56), each skill can be upgraded SKILL_LEVELS times.
        const SKILL_BUY_ENABLED = true; // false = Shift only deletes secondaries, no skill upgrades
        const SKILL_LEVELS = 6;
        const SKILL_WINDOW_MS = 450;    // all key presses of one skill run are spread over this time
        const SKILL_KEYS = {
            liveCapacity: 49, liveRegen: 50, bulletCapacity: 51, bulletRegen: 52,
            damage: 53, bulletSpeed: 54, shipSpeed: 55, shipAgility: 56
        };

        const MAX_SLOTS = 6;           // inventory slots: every missile/mine stack and every drone uses one
        const MAX_LIST = MAX_SLOTS;    // so the priority list never needs more than 6 rows
        const BUY_PAUSE_MS = 400;      // minimum gap between two purchases
        const PENDING_MS = 1800;       // a sent purchase counts as "on its way" this long (inventory arrives ~1x per second)
        const STALE_MS = 1300;         // item no longer reported -> remove it from the panel
        const CREDITS_FRESH_MS = 2500; // credits only arrive inside the inventory packet
        const KEY_RE = /^[A-Za-z0-9]{1,20}$/;
        const RESERVED = /^(Enter|Space|Tab|Escape|F1|Shift|ShiftLeft|ShiftRight)$/; // Shift is only allowed for the "delete all secondaries" key (see validDump)

        // Item id -> shop data. `drone`: the stored value is health (255 = full) and every drone uses one slot.
        const WEAPONS = {
            10: { name: 'Small Missiles', cost: 100, max: 99 },
            11: { name: 'Large Missiles', cost: 250, max: 99 },
            12: { name: 'Torpedoes', cost: 500, max: 99 },
            20: { name: 'Small Mines', cost: 100, max: 99 },
            21: { name: 'Heavy Mines', cost: 200, max: 99 },
            40: { name: 'Mining Drones', cost: 120, max: MAX_SLOTS, drone: true },
            41: { name: 'Attack Drones', cost: 120, max: MAX_SLOTS, drone: true },
            42: { name: 'Defense Drones', cost: 120, max: MAX_SLOTS, drone: true }
        };

        // ---------- Config (edited in the settings window) ----------
        // list: one inventory slot per row, in priority order (top = bought first).
        const defaults = () => ({
            autoKey: 'KeyE',
            sellKey: 'KeyV',
            burstKey: 'KeyD',
            dumpKey: 'Shift', // delete all secondaries: 'Shift' = either Shift key (fires on release), any other key fires on press
            strict: true,
            list: [
                { id: 10, on: true },
                { id: 42, on: true },
                { id: 42, on: true },
                { id: 11, on: true },
                { id: 42, on: true },
                { id: 42, on: true }
            ]
        });

        const validKey = (c) => typeof c === 'string' && KEY_RE.test(c) && !RESERVED.test(c);
        const validDump = (c) => c === 'Shift' || validKey(c); // only the "delete all secondaries" key may be Shift

        function clean(raw) {
            const base = defaults();
            if (!raw || typeof raw !== 'object') return base;
            const pick = (v, d) => (v === null ? null : validKey(v) ? v : d);
            const autoKey = pick(raw.autoKey, base.autoKey);
            let sellKey = pick(raw.sellKey, base.sellKey);
            if (autoKey && autoKey === sellKey) sellKey = null; // one key, one job
            let burstKey = pick(raw.burstKey, base.burstKey);
            if (burstKey && (burstKey === autoKey || burstKey === sellKey)) burstKey = null;
            // older saved configs have no dumpKey -> default (Shift); null = deliberately unassigned
            let dumpKey = raw.dumpKey === null ? null : validDump(raw.dumpKey) ? raw.dumpKey : base.dumpKey;
            if (dumpKey && (dumpKey === autoKey || dumpKey === sellKey || dumpKey === burstKey)) dumpKey = null;
            const list = Array.isArray(raw.list)
                ? raw.list.slice(0, MAX_LIST).map((it) => {
                    const id = Number(it && it.id);
                    if (!WEAPONS[id]) return null;
                    return { id, on: it.on !== false };
                }).filter(Boolean)
                : base.list;
            return { autoKey, sellKey, burstKey, dumpKey, strict: typeof raw.strict === 'boolean' ? raw.strict : base.strict, list };
        }

        function load() {
            try { return clean(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')); } catch (_) { return defaults(); }
        }

        let cfg = load();
        const copy = (o) => JSON.parse(JSON.stringify(o));

        function save(next) {
            cfg = clean(next);
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg)); return true; } catch (_) { return false; }
        }

        // ---------- Remove message config (wire format of the trash button) ----------
        let removeCfg = { name: REMOVE_NAME, field: REMOVE_FIELD };
        try {
            const r = JSON.parse(localStorage.getItem(REMOVE_STORAGE_KEY) || 'null');
            if (r && typeof r.name === 'string') {
                removeCfg = { name: r.name, field: r.field === null ? null : (typeof r.field === 'string' ? r.field : 'index') };
            }
        } catch (_) { /* keep the defaults */ }

        // setRemove('<name>', '<field>') saves the message; field = null -> "data" is the bare slot index
        function setRemove(name, field) {
            removeCfg = { name: String(name || ''), field: field === undefined ? 'index' : field };
            try { localStorage.setItem(REMOVE_STORAGE_KEY, JSON.stringify(removeCfg)); } catch (_) { /* not persisted */ }
            return copy(removeCfg);
        }

        const removeReady = () => !!removeCfg.name;
        const removeMsg = (index) => ({
            name: removeCfg.name,
            data: removeCfg.field ? { [removeCfg.field]: index } : index
        });

        // ---------- State ----------
        const inventory = {};  // item id -> total amount
        const stacks = {};     // item id -> list of slot amounts, e.g. { 20: [8, 8] }
        const state = { credits: null, creditsAt: 0 };
        const lastSeen = {};
        let sock = null;
        let autoOn = false;
        let lastFresh = true;
        let lastOpen = false;

        // Shift handling: slotOrder = weapon ids in the order of the last inventory packet (= slot index for removal)
        let dumping = false;   // true while Shift is held
        let slotOrder = [];
        let slotAt = 0;        // when slotOrder was last filled (0 = already used by a sweep)
        let warnedRemove = false;
        let shiftDown = false;
        let shiftCancelled = false; // Enter was pressed together with Shift -> chat combination, do nothing on release
        let enterDown = false;
        let dumpTimer = null;

        const creditsFresh = () => Date.now() - state.creditsAt < CREDITS_FRESH_MS;
        const ready = () => !!sock && sock.readyState === 1;

        const fmt = (id) => {
            const s = stacks[id] || [inventory[id]];
            if (WEAPONS[id] && WEAPONS[id].drone) return s.map((q) => Math.round((q / 255) * 100) + ' %').join(' / ');
            const sum = s.reduce((a, c) => a + c, 0);
            return s.length > 1 ? `${sum} (${s.join('+')})` : String(sum);
        };

        // ---------- Panel ----------
        let panel = null;

        function ensurePanel() {
            if (panel && panel.isConnected) return;
            if (!document.body) return;
            panel = document.createElement('div');
            panel.id = 'anon-inventory-panel';
            panel.style.cssText =
                'position:fixed;left:15px;top:300px;z-index:99999;pointer-events:none;display:none;' +
                'background:rgba(5,24,27,.82);color:#d9fff1;font:13px Arial,sans-serif;padding:8px 12px;' +
                'border:1px solid rgba(103,226,190,.35);border-radius:8px;min-width:150px';
            document.body.appendChild(panel);
        }

        function render() {}

        // ---------- Receiving (called by Module 1's WebSocket hook) ----------
        async function handle(d) {
            try {
                const ab = d instanceof Blob ? await d.arrayBuffer() : d;
                if (!(ab instanceof ArrayBuffer)) return;
                const b = new Uint8Array(ab);
                if (b[0] !== 0xaf || b.length < 8 || (b.length - 5) % 3 !== 0) return;

                // Layout: byte 0 = type, bytes 1-4 = credits (u32 little-endian), then 3 bytes per item: id, amount, timer.
                state.credits = (b[1] | (b[2] << 8) | (b[3] << 16) | (b[4] << 24)) >>> 0;
                state.creditsAt = Date.now();

                // The same id can appear several times (several slots) -> collect the stacks.
                const msg = {};
                const order = []; // weapon ids in packet order (an object would sort them by id)
                for (let i = 5; i + 2 < b.length; i += 3) {
                    (msg[b[i]] = msg[b[i]] || []).push(b[i + 1]);
                    if (WEAPONS[b[i]]) order.push(b[i]);
                }
                const now = Date.now();
                for (const id in msg) {
                    stacks[id] = msg[id];
                    inventory[id] = msg[id].reduce((a, c) => a + c, 0);
                    lastSeen[id] = now;
                }
                slotOrder = order;
                slotAt = now;
                render();
                if (dumping) dumpAll(); // Shift still held: clear whatever arrived in the meantime
            } catch (_) { /* never let a bad packet break the game */ }
        }

        // The server just stops reporting used-up items, so drop what has not been seen for a while.
        setInterval(() => {
            let changed = false;
            const now = Date.now();
            for (const id in lastSeen) {
                if (now - lastSeen[id] > STALE_MS) {
                    delete lastSeen[id]; delete inventory[id]; delete stacks[id];
                    changed = true;
                }
            }
            const fresh = creditsFresh();
            if (fresh !== lastFresh) { lastFresh = fresh; changed = true; }
            const open = ready();
            if (open !== lastOpen) { lastOpen = open; changed = true; }
            if (changed || !panel || !panel.isConnected) render();
        }, 200);

        // ---------- Sending ----------
        const send = (obj) => sock.send(JSON.stringify(obj));

        // Debug: log every outgoing JSON message (to find the name of the "remove weapon" message)
        let sniffing = false;
        const hooked = new WeakSet();

        function hookSend(ws) {
            if (hooked.has(ws)) return;
            hooked.add(ws);
            const orig = ws.send;
            ws.send = function (data) {
                if (sniffing && typeof data === 'string') console.log('[Anon sniff] ->', data);
                return orig.apply(this, arguments);
            };
        }

        // sniff() toggles, sniff(true/false) sets the state
        function sniff(on) {
            sniffing = on == null ? !sniffing : !!on;
            return sniffing;
        }

        function setSocket(ws) {
            if (!ws || ws === sock) return;
            if (/starblast/i.test(String(ws.url || ''))) { sock = ws; hookSend(ws); }
        }

        // ---------- Ship skills (game keys 1-8) ----------
        // Priority order, every skill SKILL_LEVELS times:
        //   Bullet Regen / Damage (alternating) -> Ship Speed -> Ship Agility / Bullet Capacity (alternating)
        //   -> Live Capacity / Live Regen (alternating) -> Bullet Speed
        // The script does not know the gem balance, so it presses every key of the list in this order. The game ignores an
        // upgrade it cannot pay for or that is already maxed, so earlier entries get the gems first.
        const SKILL_ORDER = (() => {
            const seq = [];
            const pair = (a, b) => { for (let i = 0; i < SKILL_LEVELS; i++) seq.push(a, b); };
            const single = (a) => { for (let i = 0; i < SKILL_LEVELS; i++) seq.push(a); };
            pair(SKILL_KEYS.bulletRegen, SKILL_KEYS.damage);
            single(SKILL_KEYS.shipSpeed);
            pair(SKILL_KEYS.shipAgility, SKILL_KEYS.bulletCapacity);
            pair(SKILL_KEYS.liveCapacity, SKILL_KEYS.liveRegen);
            single(SKILL_KEYS.bulletSpeed);
            return seq;
        })();

        let skillsBusy = false; // a run is still going -> a second trigger would only double the key presses

        // Presses the whole SKILL_ORDER list through the game's own key handler, evenly spread over SKILL_WINDOW_MS.
        function buySkills() {
            if (!SKILL_BUY_ENABLED || skillsBusy || typeof document.onkeydown !== 'function') return false;
            skillsBusy = true;
            const step = SKILL_WINDOW_MS / Math.max(1, SKILL_ORDER.length - 1);
            SKILL_ORDER.forEach((keyCode, i) => {
                setTimeout(() => {
                    try {
                        if (typeof document.onkeydown === 'function') {
                            document.onkeydown({ keyCode, altKey: false, preventDefault() {} });
                        }
                    } catch (_) { /* a failed key press must not break the rest of the run */ }
                }, Math.round(i * step));
            });
            setTimeout(() => { skillsBusy = false; }, SKILL_WINDOW_MS + 50);
            return true;
        }

        // ---------- Shift: delete all secondaries + auto-buy off + buy ship skills ----------
        // One sweep removes every weapon slot of the last inventory packet, from the back to the front so the indices of
        // the remaining slots do not shift. For DUMP_WINDOW_MS after Shift is released, every new packet triggers another sweep.
        function dumpAll() {
            if (!ready()) return;
            if (!removeReady()) {
                if (!warnedRemove) {
                    warnedRemove = true;
                    console.warn('[Anon] Shift: Auto-Buy is off, but the "remove weapon" message is not set yet. ' +
                        "Run __anonInv.sniff(true), click a trash button in the game, then __anonInv.setRemove('<name>', '<field>').");
                }
                return;
            }
            if (!slotAt || Date.now() - slotAt > CREDITS_FRESH_MS) return; // no fresh slot list (or already used)
            const count = slotOrder.length;
            slotAt = 0; // this snapshot is used up; the next packet gives a new one
            for (let k = count - 1, n = 0; k >= 0; k--, n++) {
                const index = k;
                setTimeout(() => { if (ready()) send(removeMsg(index)); }, n * REMOVE_GAP_MS);
            }
        }

        function startDump() {
            dumping = true;
            setAuto(false); // auto-buy off (and it cannot be switched on again during the sweep window)
            dumpAll();
            buySkills();    // ship skill upgrades (once per trigger, ~SKILL_WINDOW_MS long)
            clearTimeout(dumpTimer);
            dumpTimer = setTimeout(stopDump, DUMP_WINDOW_MS);
        }

        function stopDump() { dumping = false; }

        // The sweep runs when Shift is RELEASED, unless Enter was pressed while Shift was down
        // (Shift+Enter is the chat combination, in either order).
        function onShiftDown() {
            shiftDown = true;
            shiftCancelled = enterDown; // Enter was already held when Shift went down
        }

        function onShiftUp(e) {
            if (!shiftDown) return;     // Shift went down while typing / settings open -> not ours
            shiftDown = false;
            if (shiftCancelled) return;
            if (typing(e) || document.getElementById('chat-settings-overlay')) return; // chat/settings took the focus meanwhile
            startDump();
        }

        function onEnterDown() {
            enterDown = true;
            if (shiftDown) shiftCancelled = true;
        }

        // ---------- Hotkeys ----------
        const typing = (e) => {
            const t = e.target;
            return !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
        };

        let selling = false;
        let sellCode = null;

        function stopSelling() {
            if (!selling) return;
            selling = false; sellCode = null;
            if (ready()) send({ name: 'end_transfer' });
        }

        const isShift = (e) => e.code === 'ShiftLeft' || e.code === 'ShiftRight';

        window.addEventListener('keydown', (e) => {
            if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || typing(e)) return;
            if (document.getElementById('chat-settings-overlay')) return; // settings open (also while assigning a key)
            if (cfg.dumpKey === 'Shift' && isShift(e)) { onShiftDown(); return; }  // Shift: fires on release (see onShiftUp)
            if (cfg.dumpKey && cfg.dumpKey !== 'Shift' && e.code === cfg.dumpKey) { startDump(); return; } // other key: fires at once
            if (cfg.sellKey && e.code === cfg.sellKey) {
                if (!selling && ready()) { selling = true; sellCode = e.code; send({ name: 'start_transfer' }); }
            } else if (cfg.autoKey && e.code === cfg.autoKey) {
                setAuto();
            } else if (cfg.burstKey && e.code === cfg.burstKey) {
                burstBuy();
            }
        }, true);

        // Enter is tracked on its own (no filters), so the Shift+Enter check also works while the chat is opening
        const isEnter = (e) => e.code === 'Enter' || e.code === 'NumpadEnter';
        window.addEventListener('keydown', (e) => { if (isEnter(e)) onEnterDown(); }, true);

        window.addEventListener('keyup', (e) => {
            if (selling && e.code === sellCode) stopSelling();
            if (isShift(e)) onShiftUp(e);
            if (isEnter(e)) enterDown = false;
        }, true);
        window.addEventListener('blur', () => { // key released while the window had no focus
            stopSelling();
            shiftDown = false; shiftCancelled = false; enterDown = false; // released elsewhere: do nothing
        });

        // ---------- Auto-buy ----------
        const pending = {}; // item id -> [{ t, cost }]
        let lastBuy = 0;

        function tickAuto() {
            if (!autoOn || dumping || !ready()) return;
            const now = Date.now();
            if (now - lastBuy < BUY_PAUSE_MS) return;

            let spent = 0;
            for (const id in pending) {
                pending[id] = pending[id].filter((p) => now - p.t < PENDING_MS);
                for (const p of pending[id]) spent += p.cost;
            }

            const slotsUsed = Object.values(stacks).reduce((a, s) => a + s.length, 0);
            const slotsPending = Object.values(pending).reduce((a, p) => a + p.length, 0);

            const need = {};
            for (const item of cfg.list) {
                if (!item.on) continue;
                const w = WEAPONS[item.id];
                need[item.id] = (need[item.id] || 0) + 1;

                const have = (stacks[item.id] || []).length;
                const inFlight = (pending[item.id] || []).length;
                if (have + inFlight >= need[item.id]) continue;

                if (slotsUsed + slotsPending >= MAX_SLOTS) return;

                const known = state.credits != null && creditsFresh();
                if (known && state.credits - spent < w.cost) {
                    if (cfg.strict) return;
                    continue;
                }

                send({ name: BUY_NAME, data: { type: item.id } });
                (pending[item.id] = pending[item.id] || []).push({ t: now, cost: w.cost });
                lastBuy = now;
                return;
            }
        }

        setInterval(tickAuto, 300);

        // Einmaliger Schnellkauf: kauft alles, was laut Prioritätenliste fehlt, innerhalb ~0,5 s.
        function burstBuy() {
            if (dumping || !ready()) return; // no buying during the Shift (delete all) sweep
            const now = Date.now();

            let spent = 0;
            for (const id in pending) {
                pending[id] = pending[id].filter((p) => now - p.t < PENDING_MS);
                for (const p of pending[id]) spent += p.cost;
            }
            let slotsUsed = Object.values(stacks).reduce((a, s) => a + s.length, 0)
                          + Object.values(pending).reduce((a, p) => a + p.length, 0);
            let credits = state.credits != null && creditsFresh() ? state.credits - spent : Infinity;

            const need = {}, queued = {}, queue = [];
            for (const item of cfg.list) {
                if (!item.on) continue;
                const w = WEAPONS[item.id];
                need[item.id] = (need[item.id] || 0) + 1;

                const owned = (stacks[item.id] || []).length + (pending[item.id] || []).length + (queued[item.id] || 0);
                if (owned >= need[item.id]) continue;
                if (slotsUsed >= MAX_SLOTS) break;
                if (credits < w.cost) {
                    if (cfg.strict) break;
                    continue;
                }
                queue.push(item.id);
                queued[item.id] = (queued[item.id] || 0) + 1;
                credits -= w.cost;
                slotsUsed++;
            }
            if (!queue.length) return;

            // Käufe gleichmäßig auf ~450 ms verteilen (max. 100 ms Abstand)
            const step = queue.length > 1 ? Math.min(100, 450 / (queue.length - 1)) : 0;
            lastBuy = now + 500; // Auto-Buy kurz aussperren, damit nichts doppelt gekauft wird
            queue.forEach((id, i) => {
                (pending[id] = pending[id] || []).push({ t: now, cost: WEAPONS[id].cost });
                setTimeout(() => { if (ready() && !dumping) send({ name: BUY_NAME, data: { type: id } }); }, i * step);
            });
        }

        // setAuto() toggles, setAuto(true/false) sets the state. During the Shift sweep it can only be switched off.
        function setAuto(on) {
            const next = on == null ? !autoOn : !!on;
            if (dumping && next) return autoOn;
            autoOn = next;
            render();
            return autoOn;
        }

        // ---------- Bridge for Module 1 (socket + packets) and Module 2 (settings window) ----------
        window.__anonInv = {
            setSocket,
            handle,
            auto: setAuto,
            getConfig: () => copy(cfg),
            defaults: () => defaults(),
            clean: (raw) => clean(raw),
            save,
            maxList: MAX_LIST,
            weapons: () => Object.keys(WEAPONS).map((id) => ({ id: Number(id), ...WEAPONS[id] })),
            // true while the old standalone "Starblast Inventar + Item-Kauf" script is also running
            legacyActive: () => typeof window.sbAuto === 'function',
            // Shift = delete all secondaries: find / set the wire format of the "remove weapon" message
            sniff,
            setRemove,
            // Ship skills: run the upgrade sequence by hand (e.g. from the console for testing)
            buySkills,
            // for debugging in the console
            inventory, stacks, state
        };
    })();

    // ▓▓▓ BEREICH: Gem-Farbe (eigener Scope) ▓▓▓
    // MODULE 5: Gem Color (gemcol)
    // Standalone: recolours the gems in the game; colour pickers in the game's settings menu.
    (function () {

// ╔══════════════════════════════════════════════════════════════════════
        // ║ BLOCK: Gem-Farbe (gemcol)
        // ║ Datei: 09_gemcol/gemcol.js    Bereich: Gem-Farbe
        // ║ Verändert die Farbe (und den Glanz) der Gems im Spiel und fügt zwei Farbwähler
        // ║ ("Gem Color", "Gem Shine") in das Einstellungsmenü des Spiels ein.
        // ║
        // ║ Robust gegen Timing/Überschreiben:
        // ║   - Hook: sucht die Gem-Klasse alle 100 ms und prüft danach weiter, ob getModelInstance
        // ║     noch unser Wrapper ist (falls das Spiel sie ersetzt, wird neu eingehängt).
        // ║   - Menü: wird alle 250 ms geprüft (nicht nur bei DOM-Änderungen) und neu eingefügt,
        // ║     wenn das Spiel das Menü neu aufbaut. Zusätzlich ein MutationObserver für schnelle Reaktion.
        // ║
        // ║ Eigenständig: braucht nichts aus anderen Blöcken.
        // ║ Keine Konsolen-Ausgaben. Schnittstellen über window:
        // ║   setzt:  window.__gemcol  (nur Debug: __gemcol.diag() in der Konsole)
        // ║ localStorage: gemcolor (Farbe), gemshine (Glanzfarbe), als JSON-String gespeichert
        // ╚══════════════════════════════════════════════════════════════════════

        'use strict';

        // Standardfarben aus dem Client-Theme (Mint-Akzent #1fd39b, heller Glanz #a3ffe2)
        const GEM_DEFAULT_COLOR = '#1fd39b';
        const GEM_DEFAULT_SHINE = '#a3ffe2';

        const gemState = { hookClass: null, hookInstalledAt: 0, rewraps: 0, menuInjectedAt: 0, menuInjects: 0, scans: 0 };

        function gemGet(key, def) {
            try { return JSON.parse(localStorage.getItem(key)) || def; } catch (_) { return def; }
        }

        // ---------- Gem-Material einfärben ----------
        function gemWrap(C) {
            const current = C.prototype.getModelInstance;
            if (typeof current !== 'function' || current.__gemcol) return false;
            const wrapped = function () {
                const res = current.apply(this, arguments);
                try {
                    this.material.color.set(gemGet('gemcolor', GEM_DEFAULT_COLOR));
                    this.material.specular.set(gemGet('gemshine', GEM_DEFAULT_SHINE));
                } catch (_) {}
                return res;
            };
            wrapped.__gemcol = true;
            C.prototype.getModelInstance = wrapped;
            return true;
        }

        function gemFindClass() {
            gemState.scans++;
            for (const i in window) {
                try {
                    const C = window[i];
                    if (C && C.prototype && typeof C.prototype.createModel === 'function' &&
                        C.prototype.createModel.toString().includes('Crystal')) return C;
                } catch (_) {}
            }
            return null;
        }

        function gemHookTick() {
            try {
                if (!gemState.hookClass) {
                    const C = gemFindClass();
                    if (!C) return;
                    gemState.hookClass = C;
                    if (gemWrap(C)) gemState.hookInstalledAt = Date.now();
                    return;
                }
                // Wurde die Methode vom Spiel ersetzt? Dann neu einhängen.
                if (gemWrap(gemState.hookClass)) gemState.rewraps++;
            } catch (_) {}
        }
        setInterval(gemHookTick, 100);

        // ---------- Farbwähler im Menü ----------
        function gemOption(id, label, def) {
            const div = document.createElement('div');
            div.className = 'option';
            div.setAttribute('data-gemcol', id);
            div.innerHTML = label + '<div class="range"><input type="color" style="width:130px;border:transparent;background:transparent"><span></span></div>';
            const input = div.querySelector('input');
            const text = div.querySelector('span');
            input.value = text.textContent = gemGet(id, def);
            input.oninput = () => {
                text.textContent = input.value;
                try { localStorage.setItem(id, JSON.stringify(input.value)); } catch (_) {}
            };
            div.id = id;
            return div;
        }

        function gemInjectMenu() {
            try {
                const checkbox = document.querySelector('.option input[type=checkbox]');
                const first = checkbox && checkbox.closest('.option');
                const box = first && first.parentElement;
                if (!box || box.querySelector('[data-gemcol]')) return;
                box.append(gemOption('gemcolor', 'Gem Color', GEM_DEFAULT_COLOR), gemOption('gemshine', 'Gem Shine', GEM_DEFAULT_SHINE));
                gemState.menuInjectedAt = Date.now();
                gemState.menuInjects++;
            } catch (_) {}
        }

        // Die Seite wird beim Start neu geschrieben (document.write): der Observer muss am
        // aktuellen documentElement hängen und wird bei Bedarf neu angehängt.
        let gemObserved = null;
        const gemObserver = new MutationObserver(gemInjectMenu);
        function gemMenuTick() {
            const root = document.documentElement;
            if (root && root !== gemObserved) {
                gemObserver.disconnect();
                gemObserver.observe(root, { childList: true, subtree: true });
                gemObserved = root;
            }
            gemInjectMenu();
        }
        setInterval(gemMenuTick, 250);

        window.__gemcol = {
            diag: () => ({
                hookClassFound: !!gemState.hookClass, hookInstalledAt: gemState.hookInstalledAt, rewraps: gemState.rewraps,
                menuInjectedAt: gemState.menuInjectedAt, menuInjects: gemState.menuInjects, classScans: gemState.scans,
                menuFound: !!document.querySelector('.option input[type=checkbox]'), pickersInDom: document.querySelectorAll('[data-gemcol]').length,
                color: gemGet('gemcolor', GEM_DEFAULT_COLOR), shine: gemGet('gemshine', GEM_DEFAULT_SHINE)
            })
        };
    })();
})();
