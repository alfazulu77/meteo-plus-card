# Meteo+ card

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz)
![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2024.8%2B-03a9f4)
![License](https://img.shields.io/badge/license-MIT-green)

**🇮🇹 [Italiano](#-italiano) · 🇬🇧 [English](#-english)**

![Meteo+ card](images/preview.png)

---

## 🇮🇹 Italiano

Una card meteo per le plance di **Home Assistant**, con sfondo e **animazioni che seguono il tempo reale**.
Mostra il meteo attuale, le prossime 24 ore, i prossimi giorni e i dettagli.
I dati arrivano da [Open-Meteo](https://open-meteo.com): sono gratuiti e **non serve nessuna chiave API**.

### Cosa fa

- 🌡️ **Meteo attuale**: temperatura, condizioni, massima e minima del giorno.
- 🕒 **Prossime 24 ore**: icona, temperatura e probabilità di pioggia ora per ora.
- 📅 **Prossimi giorni** (da 1 a 7): barre delle temperature; **tocca un giorno** per vedere pioggia, vento, UV, alba e tramonto.
- 📊 **Dettagli**: temperatura percepita, umidità, vento e raffiche, indice UV, pioggia di oggi, pressione, visibilità, alba e tramonto, qualità dell'aria.
- 🎨 **Sfondo dinamico**: il colore cambia con il meteo e con il giorno o la notte.
- 🌧️ **Animazioni meteo**: pioggia, pioviggine, neve, grandine, temporale con lampi e fulmini, nuvole che scorrono, nebbia, sole con raggi e stelle (con stelle cadenti) di notte. Si fermano da sole quando la card non è visibile, per non pesare sul dispositivo.
- 🌍 **Scelta del fornitore meteo**: Automatico, ItaliaMeteo ARPAE, ECMWF, DWD ICON, MeteoSvizzera, Météo-France, UK Met Office, MET Norway, NOAA GFS, GEM, JMA. Se un fornitore non copre la tua zona, la card passa da sola su Automatico.
- 🏠 **Posizione**: se non la imposti, usa quella di casa configurata in Home Assistant.
- ⚙️ **Editor visuale**: tutte le opzioni si impostano senza scrivere YAML.
- 📴 **Funziona anche offline**: mostra gli ultimi dati scaricati.
- 🌐 **Italiano e inglese**: la lingua segue quella del tuo profilo di Home Assistant.

![Animazioni](images/animations.jpg)

### Installazione con HACS (consigliata)

> Il repository deve essere **pubblico** perché HACS possa vederlo.

1. Apri **HACS** in Home Assistant.
2. In alto a destra premi **⋮** → **Repository personalizzati**.
3. Incolla l'indirizzo `https://github.com/alfazulu77/meteo-plus-card`, scegli la categoria **Dashboard** e premi **Aggiungi**.
4. Cerca **Meteo+ card** in HACS e premi **Scarica**.
5. Quando HACS te lo chiede, **ricarica la pagina** del browser.

Con HACS ricevi gli aggiornamenti in automatico.

### Installazione manuale

1. Scarica il file [`meteo-plus-card.js`](meteo-plus-card.js). Lo trovi anche nelle [Releases](../../releases).
2. Copialo nella cartella **`/config/www/`** di Home Assistant, per esempio con *File editor*, *Studio Code Server* o *Samba*. Se la cartella `www` non esiste, creala e riavvia Home Assistant.
3. Vai su **Impostazioni → Plance → ⋮ (in alto a destra) → Risorse → Aggiungi risorsa**:
   - **URL:** `/local/meteo-plus-card.js?v=1.1.0`
   - **Tipo di risorsa:** *Modulo JavaScript*

   Se non vedi la voce «Risorse», attiva la **Modalità avanzata** nel tuo profilo utente (in basso a sinistra, sul tuo nome).
4. **Ricarica la pagina.** Nell'app Home Assistant per telefono vai su *Impostazioni → Companion app → Debug → Reimposta cache del frontend*.

Quando aggiorni manualmente il file, cambia il numero dopo `?v=` nella risorsa (per esempio `?v=1.1.1`), così il browser scarica la nuova versione.

### Aggiungere la card a una plancia

1. Apri una plancia e premi **✏️ Modifica**.
2. Premi **+ Aggiungi scheda** e cerca **Meteo+**.
3. Scegli le opzioni nell'editor visuale e premi **Salva**.

### Configurazione YAML

Tutte le opzioni sono facoltative.

```yaml
type: custom:meteo-plus-card
name: Casa                 # nome mostrato (predefinito: nome di Home Assistant)
model: best_match          # fornitore meteo, vedi la tabella sotto
latitude: 45.6983          # predefinita: posizione di casa
longitude: 9.6773
temperature_unit: c        # c oppure f (predefinita: unità di Home Assistant)
wind_unit: kmh             # kmh, ms (m/s) oppure kn (nodi)
animations: true           # animazioni meteo
dynamic_background: true   # sfondo che cambia con il meteo
show_hourly: true          # prossime 24 ore
show_daily: true           # prossimi giorni
days: 7                    # quanti giorni mostrare (da 1 a 7)
show_details: true         # riquadri con i dettagli
show_air_quality: true     # qualità dell'aria
refresh_minutes: 15        # ogni quanti minuti aggiornare (minimo 5)
```

| Opzione | Predefinito | Descrizione |
|---|---|---|
| `name` | nome di HA | Nome della località mostrato in alto |
| `model` | `best_match` | Fornitore meteo |
| `latitude` / `longitude` | casa | Coordinate di un'altra località |
| `temperature_unit` | unità di HA | `c` o `f` |
| `wind_unit` | `kmh` | `kmh`, `ms`, `kn` |
| `animations` | `true` | Animazioni meteo |
| `dynamic_background` | `true` | Sfondo che cambia con il meteo; se `false` lo sfondo è scuro |
| `show_hourly` | `true` | Mostra le prossime 24 ore |
| `show_daily` | `true` | Mostra i prossimi giorni |
| `days` | `7` | Numero di giorni (1–7) |
| `show_details` | `true` | Mostra i riquadri dei dettagli |
| `show_air_quality` | `true` | Mostra la qualità dell'aria |
| `refresh_minutes` | `15` | Intervallo di aggiornamento in minuti |

**Fornitori (`model`):**

| Valore | Fornitore |
|---|---|
| `best_match` | Automatico (consigliato) |
| `italia_meteo_arpae_icon_2i` | ItaliaMeteo ARPAE — Italia, 2 km, previsioni di 2-3 giorni |
| `ecmwf_ifs025` | ECMWF — globale, fino a 15 giorni |
| `icon_seamless` | DWD ICON (Germania) |
| `meteoswiss_icon_seamless` | MeteoSvizzera |
| `meteofrance_seamless` | Météo-France |
| `ukmo_seamless` | UK Met Office |
| `metno_seamless` | MET Norway |
| `gfs_seamless` | NOAA GFS (USA) |
| `gem_seamless` | GEM (Canada) |
| `jma_seamless` | JMA (Giappone) |

### Esempi

**Card compatta** (solo meteo attuale e prossime ore):
```yaml
type: custom:meteo-plus-card
show_daily: false
show_details: false
```

**Un'altra città con un fornitore specifico:**
```yaml
type: custom:meteo-plus-card
name: Roma
latitude: 41.9028
longitude: 12.4964
model: italia_meteo_arpae_icon_2i
days: 3
```

### Problemi frequenti

- **«Custom element doesn't exist: meteo-plus-card»**: la risorsa non è caricata. Controlla l'URL e il tipo *Modulo JavaScript*, poi ricarica la pagina svuotando la cache.
- **La card non si aggiorna dopo un aggiornamento**: cambia il numero `?v=` nella risorsa e ricarica la pagina.
- **«Impossibile scaricare il meteo»**: il dispositivo che mostra la plancia deve poter raggiungere `api.open-meteo.com`. I dati vengono scaricati dal browser, non dal server di Home Assistant.
- **Mancano alcuni giorni**: con ItaliaMeteo ARPAE è normale, perché prevede solo 2-3 giorni.

> 🌐 **Lingua:** la card è in italiano se Home Assistant è in italiano, altrimenti in inglese. Si adatta da sola alla lingua del tuo profilo.

---

## 🇬🇧 English

![Meteo+ card in English](images/preview_en.png)

A weather card for **Home Assistant** dashboards, with a background and **animations that follow the real weather**.
It shows current conditions, the next 24 hours, the coming days and detailed data.
Data comes from [Open-Meteo](https://open-meteo.com): it is free and **no API key is needed**.

### Features

- 🌡️ **Current weather**: temperature, conditions, today's high and low.
- 🕒 **Next 24 hours**: icon, temperature and chance of rain for each hour.
- 📅 **Coming days** (1 to 7): temperature bars; **tap a day** to see rain, wind, UV, sunrise and sunset.
- 📊 **Details**: feels-like temperature, humidity, wind and gusts, UV index, today's rain, pressure, visibility, sunrise and sunset, air quality.
- 🎨 **Dynamic background**: the color changes with the weather and with day or night.
- 🌧️ **Weather animations**: rain, drizzle, snow, hail, thunderstorms with flashes and lightning bolts, drifting clouds, fog, sun rays by day and twinkling (and shooting) stars by night. They pause automatically when the card is not visible, so they don't load your device.
- 🌍 **Choice of weather provider**: Auto, ItaliaMeteo ARPAE, ECMWF, DWD ICON, MeteoSwiss, Météo-France, UK Met Office, MET Norway, NOAA GFS, GEM, JMA. If a provider doesn't cover your area, the card falls back to Auto on its own.
- 🏠 **Location**: if you don't set one, the card uses the home location configured in Home Assistant.
- ⚙️ **Visual editor**: every option can be set without writing YAML.
- 📴 **Works offline**: shows the last downloaded data.
- 🌐 **Italian and English**: the language follows your Home Assistant profile.

### Installation with HACS (recommended)

> The repository must be **public** for HACS to see it.

1. Open **HACS** in Home Assistant.
2. Press **⋮** in the top-right corner → **Custom repositories**.
3. Paste `https://github.com/alfazulu77/meteo-plus-card`, select the **Dashboard** category and press **Add**.
4. Search for **Meteo+ card** in HACS and press **Download**.
5. When HACS asks you to, **reload the browser page**.

HACS keeps the card up to date automatically.

### Manual installation

1. Download [`meteo-plus-card.js`](meteo-plus-card.js). It is also attached to every [Release](../../releases).
2. Copy it into Home Assistant's **`/config/www/`** folder, for example with *File editor*, *Studio Code Server* or *Samba*. If the `www` folder doesn't exist, create it and restart Home Assistant.
3. Go to **Settings → Dashboards → ⋮ (top right) → Resources → Add resource**:
   - **URL:** `/local/meteo-plus-card.js?v=1.1.0`
   - **Resource type:** *JavaScript module*

   If you don't see "Resources", enable **Advanced mode** in your user profile (bottom left, on your name).
4. **Reload the page.** In the Home Assistant phone app go to *Settings → Companion app → Debugging → Reset frontend cache*.

When you update the file by hand, change the number after `?v=` in the resource (for example `?v=1.1.1`) so the browser loads the new version.

### Adding the card to a dashboard

1. Open a dashboard and press **✏️ Edit**.
2. Press **+ Add card** and search for **Meteo+**.
3. Choose the options in the visual editor and press **Save**.

### YAML configuration

All options are optional.

```yaml
type: custom:meteo-plus-card
name: Home                 # displayed name (default: Home Assistant location name)
model: best_match          # weather provider, see the table below
latitude: 45.6983          # default: home location
longitude: 9.6773
temperature_unit: c        # c or f (default: Home Assistant unit)
wind_unit: kmh             # kmh, ms (m/s) or kn (knots)
animations: true           # weather animations
dynamic_background: true   # background that follows the weather
show_hourly: true          # next 24 hours
show_daily: true           # coming days
days: 7                    # number of days to show (1 to 7)
show_details: true         # detail tiles
show_air_quality: true     # air quality
refresh_minutes: 15        # update interval in minutes (minimum 5)
```

| Option | Default | Description |
|---|---|---|
| `name` | HA name | Location name shown at the top |
| `model` | `best_match` | Weather provider |
| `latitude` / `longitude` | home | Coordinates of another location |
| `temperature_unit` | HA unit | `c` or `f` |
| `wind_unit` | `kmh` | `kmh`, `ms`, `kn` |
| `animations` | `true` | Weather animations |
| `dynamic_background` | `true` | Background follows the weather; if `false` it is dark |
| `show_hourly` | `true` | Show the next 24 hours |
| `show_daily` | `true` | Show the coming days |
| `days` | `7` | Number of days (1–7) |
| `show_details` | `true` | Show the detail tiles |
| `show_air_quality` | `true` | Show air quality |
| `refresh_minutes` | `15` | Update interval in minutes |

**Providers (`model`):**

| Value | Provider |
|---|---|
| `best_match` | Auto (recommended) |
| `italia_meteo_arpae_icon_2i` | ItaliaMeteo ARPAE — Italy, 2 km, 2–3 day forecast |
| `ecmwf_ifs025` | ECMWF — global, up to 15 days |
| `icon_seamless` | DWD ICON (Germany) |
| `meteoswiss_icon_seamless` | MeteoSwiss |
| `meteofrance_seamless` | Météo-France |
| `ukmo_seamless` | UK Met Office |
| `metno_seamless` | MET Norway |
| `gfs_seamless` | NOAA GFS (USA) |
| `gem_seamless` | GEM (Canada) |
| `jma_seamless` | JMA (Japan) |

### Examples

**Compact card** (current weather and next hours only):
```yaml
type: custom:meteo-plus-card
show_daily: false
show_details: false
```

**Another city with a specific provider:**
```yaml
type: custom:meteo-plus-card
name: London
latitude: 51.5072
longitude: -0.1276
model: ukmo_seamless
```

### Troubleshooting

- **"Custom element doesn't exist: meteo-plus-card"**: the resource is not loaded. Check the URL and the *JavaScript module* type, then reload the page clearing the cache.
- **The card doesn't change after an update**: change the `?v=` number in the resource and reload the page.
- **"Could not download the weather"**: the device showing the dashboard must be able to reach `api.open-meteo.com`. Data is downloaded by the browser, not by the Home Assistant server.
- **Some days are missing**: this is normal with ItaliaMeteo ARPAE, which only forecasts 2–3 days.

> 🌐 **Language:** the card is in Italian when Home Assistant is set to Italian, and in English otherwise. It follows your profile language automatically.

---

Weather data by [Open-Meteo.com](https://open-meteo.com) (CC BY 4.0) · MIT License
