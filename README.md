# europeanmanagement.eu

Sito di European Management Institute S.r.l., in italiano e in inglese. È pubblicato con GitHub Pages.

## Cartelle

| Cartella | Contenuto |
|---|---|
| `site/` | Il sito pronto, così come va online. |
| `sorgente/` | I file da cui si genera il sito: testi, codice, stili e immagini. |
| `tools/` | Gli strumenti che generano `site/` e lo controllano. |

## Pubblicare

Ogni modifica di `site/` sul ramo `main` va online da sola in pochi minuti. Nella scheda **Actions** si vede l'esito: i file vengono controllati prima della pubblicazione, poi il sito viene verificato online pagina per pagina e i motori di ricerca vengono avvisati. Alla fine Chrome lo apre come farebbe un visitatore, da computer e da telefono, e misura velocità, accessibilità e SEO: le ultime schermate sono nel ramo `schermate`.

Il file `site/CNAME` collega il dominio: non va tolto.

## Modificare

1. Modificare i file in `sorgente/`.
2. Rigenerare il sito, con una sigla nuova a ogni versione (per esempio la data):

   ```sh
   npm install -g playwright sharp && npx playwright install chromium
   cd tools && npm install && cd ..
   node tools/build.mjs sorgente site 20270115a
   node tools/controlla.mjs site
   ```

3. Caricare le modifiche su `main`.

`tools/pagine.mjs` contiene l'elenco delle pagine, i vecchi indirizzi con la pagina a cui portano e i dati dell'azienda letti dai motori di ricerca.

## Area clienti

`/area-clienti/` è una sezione riservata, senza collegamenti dal sito e fuori dai motori di ricerca. I contenuti sono cifrati (AES-256): in `site/area-clienti/` ci sono solo file illeggibili, che si aprono nel browser con login e password. Si preparano con

```sh
EMI_UTENTE=... EMI_PASSWORD=... node tools/area-clienti.mjs <cartella in chiaro> site/area-clienti
```

Per aggiornare solo i contenuti si usa lo stesso comando senza login e password: la pagina contiene una chiave pubblica che permette di cifrare ma non di leggere, e gli accessi restano quelli di prima.

Questo repository è pubblico: qui non vanno mai caricati la cartella in chiaro, il login o la password. Cambiando password cambiano anche tutti i file cifrati. Le copie vecchie però restano nella cronologia e si aprono ancora con la password di allora.

## Versione precedente

Il sito in linea fino al 22 dicembre 2026 è archiviato in due rami:

- `archivio/sito-2026-pubblicato`: il sito com'era online;
- `archivio/sito-2026-sorgente`: il codice con cui era costruito.

Per rimetterlo online: **Settings → Pages → Branch**, scegliere `archivio/sito-2026-pubblicato` e salvare. Per tornare a quello nuovo, scegliere di nuovo `gh-pages`.
