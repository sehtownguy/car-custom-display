# Car Custom Display

![An iPad showing THANKS with a cat, an iPhone showing the Remote page with nine picture keys, and a macro keypad with the same keys](docs/mockup-hero.png)

A phone and an old iPad are all you need. The iPad sits on a black screen.
Press a key on your phone and a picture or a few words show up on the iPad.
Add, change and delete your own messages and pictures. No laptop, no extra
hardware, no accounts.

> **Read the [DISCLAIMER](DISCLAIMER.md) first.** This is a fun project for
> private property. A screen that faces outside a vehicle may be illegal on
> public roads where you live. You use it at your own risk.
>
> **Personal use only.** Free to build for yourself. Not for sale or commercial
> use. See the [LICENSE](LICENSE).

## The fast way: hand it to your coding assistant
If you use a coding assistant, give it this repo and this message:

> Set up the project at https://github.com/regandyvette/car-custom-display for me
> by following AGENTS.md. Read DISCLAIMER.md first and tell me what it says.
> Fork it to my GitHub, ask me what hardware I have and which free host I use
> (Vercel, Netlify, Cloudflare Pages or GitHub Pages), set it up there, then
> tell me the address and exactly what to do on my screen and my remote.

[AGENTS.md](AGENTS.md) holds the exact steps, how to change the starter
messages and colors, and a fix list for common problems. You can also follow
the steps below yourself.

## What it looks like
**The Remote (the console you press)**

| Keys | Key pressed | Edit mode |
| --- | --- | --- |
| <img src="docs/remote.png" width="220" alt="The Remote with a 3 by 3 grid of picture keys"> | <img src="docs/remote-pressed.png" width="220" alt="The Remote with Thanks selected and the status line showing what is on the screen"> | <img src="docs/remote-edit.png" width="220" alt="The Remote in edit mode with a pencil on each key"> |

| Auto tab | Setup tab |
| --- | --- |
| <img src="docs/remote-auto.png" width="220" alt="The Auto tab with Auto next and Stay on screen cards"> | <img src="docs/remote-setup.png" width="220" alt="The Setup tab with link status, message count and safety note"> |

**The Screen (what shows in the car)**

| Setup layer (tap the black screen) | Showing a message |
| --- | --- |
| <img src="docs/screen-setup.png" width="360" alt="The Screen setup layer with the address to open on your phone"> | <img src="docs/screen-live.png" width="360" alt="The Screen showing THANKS and a cat picture on black"> |

## What you need
- Something with a screen to be the **Screen** (see the hardware options
  below).
- Something to be the **Remote**: a phone, or a computer with a keyboard or
  macro keypad.
- A free [GitHub](https://github.com) account and any free static web host
  (Vercel, Netlify, Cloudflare Pages or GitHub Pages) to run your own copy.
- Internet on both devices. Independent cellular plans work when WebRTC can find a direct or relayed route. A shared Wi-Fi network or hotspot is optional.

## Build your own in 5 steps
1. **Fork this repo** on GitHub (the Fork button, top right).
2. **Host it.** Pick any free host from [Host it anywhere](#host-it-anywhere)
   below. Vercel is the quickest, but you do not need it. There is no build
   step.
3. **Open your site on the iPad**, press Screen, then in Safari use Share and
   Add to Home Screen. Open it from the new Home Screen icon. In the iPad
   Settings set Auto-Lock to Never so the screen stays on.
4. **Open the same site on your phone**, press Remote, then add it to the Home
   Screen if you plan to use it from there. On the iPad, tap **Generate code**.
   Enter the six digits on the iPhone. Compare the verification value on both
   screens, then confirm on the iPhone and on the iPad. The iPhone shows
   **Screen linked** after pairing.
5. **Press a key.** The picture shows on the iPad. The last key clears it.

Tap the black screen on the iPad any time to get back to its setup layer.

## Pick your hardware
The Screen and the Remote only need a modern browser and internet. Mix and
match.

**The Screen (what shows the picture)**
| You have | Do this |
| --- | --- |
| An old iPad or tablet | Open the site, press Screen, Add to Home Screen, set Auto-Lock to Never. This is what the original uses. |
| An old phone | Same as a tablet. |
| A laptop or mini PC wired to a monitor or car display (HDMI, USB-C, DisplayPort) | Open the site in a browser, press Screen, make the browser full screen. This is the wired option: the cable only carries the picture to the display. |
| A Raspberry Pi or similar | Same as a laptop, with the browser in full screen (kiosk) mode. |

**The Remote (what you press)**
| You have | Do this |
| --- | --- |
| Just a phone | Open the site, press Remote, tap the keys. |
| A laptop or desktop with a keyboard | Open Remote and press 1 to 8 for the messages, and 9, 0 or Backspace to clear. Keep that browser tab in front. |
| A Bluetooth or USB keyboard, or a tablet with a keyboard | Same keys as above. Pair or plug it into the device that has the Remote page open. |
| A macro keypad (Logitech MX Creative Keypad, Elgato Stream Deck, or any programmable pad) | Set the keys to send plain number keys 1 to 8, and 9 to clear, then open Remote on the computer it is plugged into. Keep that tab in front. |
| Two spare phones | One is the Screen, one is the Remote. |

Number keys only work while the Remote page is open and in front, and when
you are not in Edit mode. Keys held with Ctrl, Cmd or Alt are ignored.

**What is not supported**
The Screen and Remote both need internet access for signaling and WebRTC.
Bluetooth and USB can connect a keyboard, keypad or monitor as described above.
An offline Bluetooth or USB connection between the two web apps is unsupported.

## Host it anywhere
The app is plain files, so any host that serves static files over `https`
works. Pick one:

| Host | How |
| --- | --- |
| **Vercel** | vercel.com/new, import your fork, press Deploy. No settings. |
| **Netlify** | app.netlify.com, Add new site, Import from GitHub, pick your fork. Leave build command and publish directory empty. Or drag the folder onto the Netlify Drop page. |
| **Cloudflare Pages** | Create a project, connect your fork, framework preset None, leave the build command empty and the output directory `/`. |
| **GitHub Pages** | In your fork: Settings, Pages, Deploy from a branch, branch `main`, folder `/ (root)`. Your address is `https://YOUR-NAME.github.io/car-custom-display/`. |
| **Your own server** | Copy the files anywhere that serves static files over `https`. |

Use one fixed address for both devices. Each site address has its own Screen,
so a different address is a different screen. The address must be `https`
(a plain `http` address will not work, except `localhost` on one computer).

## Prepare a GitHub Pages release

GitHub Free serves Pages from public repositories. Use a repository you administer
and an account whose other Pages projects you trust. Project paths on the same
`OWNER.github.io` host share a browser origin. The repository and the deployed
site files are public. Custom pictures, pairing credentials, and any personal
TURN login are stored in the browsers and should never be added to the repository.

To prepare the public files locally, run
`python3 tools/prepare_pages.py /tmp/car-custom-display-pages` with a new
destination directory. The script stages an allowlist of app files and licenses,
adds a content security policy to the staged pages, and writes `.nojekyll`.
It makes no network calls. After publication is approved, place the staged files
at the root of a dedicated `gh-pages` branch. In the repository's **Settings →
Pages**, choose **Deploy from a branch**, **gh-pages**, and **/ (root)**. Enable
**Enforce HTTPS** when available. Later pushes to that branch can update the
public site.

For a repository named `car-custom-display`, the iPad opens
`https://OWNER.github.io/car-custom-display/screen.html` and the iPhone opens
`https://OWNER.github.io/car-custom-display/remote.html`.

## Make it yours
On the Remote page, press the sliders button to edit:
- **Add** a message with the plus button.
- **Change** one by tapping it: its label, its words, the picture on the
  screen, and a different picture for the key if you want.
- **Move** a message earlier or later, or **delete** it.

On the Auto tab, "Auto next" shows the next message by itself every few
seconds, and "Stay on screen" sets how long a pressed message stays.

Your messages and pictures are stored on the iPad only. Photos are shrunk
before they are sent.

## Christmas presets

- **Christmas Cat** uses the [Christmas Intensifies GIF shared on Pinterest](https://www.pinterest.com/pin/cute-cat-celebrating-christmas--25966135340245450/).
- **Merry Xmas** uses the [Merry Xmas Cat GIF on Tenor](https://tenor.com/view/merry-xmas-christmas-cat-gif-7767063256645095863).

## Display power

Set **Dim after** and **Idle brightness** in the Remote's **Setup** tab to dim after
a graphic clears while the Screen stays awake. Set **Black standby after** to zero
if you want dimming without automatic black standby. An authorized graphic or a
tap on the Screen resets idle dimming. The night setting still limits brightness.
The iPad's Screen shows whether its browser granted keep-awake.


In the Remote **Setup** tab, set brightness from 0 to 100%, then tap **Save display
settings**. The dimming schedule uses the iPad's local clock and caps brightness
at the configured nighttime level. A window may cross midnight. Equal start and
end times dim all day when enabled.

Standby blacks out the stage and pauses Auto next. A new graphic from a paired
controller exits standby. The inactivity timer measures time since the last
graphic sent by a controller or interaction with display controls. Auto next
does not reset it. With disconnect blanking enabled, the last authorized
connection dropping also triggers standby. Reconnection keeps the display black
until you press a graphic or exit standby.

The optional trip timer counts down from **Start trip** and enters standby at
zero. Set a duration and save it before starting. Restarting the Screen clears
the running countdown. Brightness and standby affect the page. Actual panel
brightness, display sleep, and unlocking remain under iPadOS control. Keep the
Home Screen app foregrounded and the iPad awake. A software wake lock is
requested when the browser supports it.

## Pairing and connectivity

The site directory determines where the two pages meet in PeerJS. The six-digit
code expires after five minutes and allows five failed attempts per code across
all connections. Compare the verification value before confirming. It is
derived from the encrypted WebRTC channel, so two independently terminated
channels display different values. After confirmation, the two browsers store a
random per-controller credential locally and prove possession on each fresh
connection. The iPad only sends the library or accepts commands after that
proof. The public site address determines a discoverable signaling room, so
visitors can attempt to connect or disrupt matchmaking. Pairing controls access
to commands and local data. In the iPad's setup, tap **Revoke** next to a controller to remove its
authorization and close its active connection. Keep the site address private.
Use a trusted HTTPS host and protect browser site data. Clearing that data may
remove credentials, settings, or messages.

The app is static. PeerJS provides signaling, and WebRTC uses a direct route
when possible. PeerJS's bundled defaults also include shared TURN relays. Some
carrier NATs and firewalls prevent direct connections, so those device pairs
need a reachable TURN relay. The shared defaults have no availability guarantee.
The Setup route label indicates relay use when the browser exposes that
information. If the devices work together on one network but repeatedly fail
over separate cellular connections, configure a reachable TURN service in
**Optional TURN relay** on both devices. A relay offering TLS over TCP on port
443 can help on restrictive networks. Use scoped or short-lived credentials
and enter them on each device. Leaving the relay URL blank restores the PeerJS
defaults. WebRTC data stays encrypted in transit, including over TURN.

See [PeerJS's NAT and TURN FAQ](https://peerjs.com/client/faq) and
[MDN's WebRTC protocol guide](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Protocols).

If you use a Mac, the number keys 1 to 8 also press the first eight keys, and
9, 0 or Backspace clears. This works with a macro keypad too, if its keys
send number keys.

## Test on an iPad and iPhone

1. Use the same trusted HTTPS URL on both devices. For a shared-network test,
   this can be a private static HTTPS host reachable by both devices with a
   certificate they trust. For independent cellular, use a pre-existing HTTPS
   host you control or approve a deployment first. A Mac's localhost URL only
   works on that Mac.
2. Add Screen on the iPad and Remote on the iPhone to their Home Screens.
   Launch both from their icons, leave the iPad unlocked and foregrounded, and
   pair them. Press a preset, clear it, and edit a graphic to check the
   existing workflow.
3. On the iPhone, save a brightness setting and test standby by pressing a
   graphic afterward. Set one-minute inactivity and trip timers and check
   them separately. Try disconnect blanking by taking the iPhone offline.
4. Turn off Wi-Fi and Personal Hotspot on both devices and verify each still
   has its own cellular data connection. Check **Screen linked** and the
   route in Remote **Setup**. Send a graphic, toggle cellular off and on on
   one device, and verify the link returns without a new code. Repeat with a
   configured relay if the bundled defaults cannot connect.
5. Reopen both Home Screen apps to verify credentials and settings persist.
   Revoke the iPhone from the iPad and verify it stops controlling the screen
   and asks to pair again.

For local regression testing, serve the repository with
`python3 -m http.server 8080 --bind 127.0.0.1` and open
`http://127.0.0.1:8080/tests/browser.html` in desktop Chrome. The tests use
isolated IndexedDB keys, local signaling, and real WebRTC data channels.
They do not verify carrier routing, third-party services, or iOS lifecycle behavior.

## Files
| File | What it is |
| --- | --- |
| `AGENTS.md` | Step by step setup and changes, for a coding assistant or a person |
| `index.html` | Start page: Screen or Remote |
| `screen.html` | The iPad page |
| `remote.html` | The phone page |
| `shared.js` | Code both pages share, and the starter messages |
| `app.css` | The look |
| `docs/` | The pictures used in this README |
| `media/` | Plain starter pictures, drawn by `make_placeholders.py` |
| `vendor/` | PeerJS, copied in so nothing loads from another site |
| `fonts/` | The Outfit font |

## Credits and licenses
- App code: free for personal and noncommercial use under the
  [PolyForm Noncommercial License 1.0.0](LICENSE). You may use it, change it
  and share it for free. **You may not sell it, sell a product or service built
  on it, or use it for any commercial purpose.** Keep the copyright notice when
  you share it. For commercial use, ask first:
  [@regandyvette](https://www.instagram.com/regandyvette/).
- PeerJS: see `vendor/PEERJS-LICENSE.txt`.
- Outfit font: SIL Open Font License, see `fonts/OUTFIT-LICENSE.txt`.

Made by [@regandyvette](https://www.instagram.com/regandyvette/).
