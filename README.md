# PANI PWNI: VICE CHAAT

Eine eigenständige tropische Neon-Pixel-Art-Meme-Webseite für das CTF-Team **Streetfood Pani Pwni** – mit Küsten-Sonnenuntergang und Crime-Game-Parodie, aber ohne fremde Spiel-, Bild- oder Musik-Assets.

## Enthalten

- Simulierte Chaat-City-Dispatch-Sequenz mit Terminal-Log
- Eigenes, per Canvas gezeichnetes Pixel-Pani-Puri-Maskottchen
- Endlose Pani-Puri-Conga vor Pixel-Skyline, Palmen, Wasser und Neon-Sonnenuntergang
- Originaler 8-Bit-Synthwave-Sound, live mit der Web Audio API erzeugt
- Five-Star-Spice-Level und VICE CHAAT FM
- Automatisch reduzierte Bewegung bei entsprechender Systemeinstellung
- Dezenter Hinweis auf drei versteckte Easter Eggs
- Konami-Code-Easter-Egg: `↑ ↑ ↓ ↓ ← → ← → B A`
- Kleine spielbare Chaat-Konsole mit versteckter CTF-Flag
- Responsive Darstellung ohne externe Assets oder Abhängigkeiten

## Lokal starten

Da die Seite nur aus HTML, CSS und JavaScript besteht, genügt ein kleiner lokaler Webserver:

```bash
cd streetfood-pani-pwni
python3 -m http.server 8080
```

Danach im Browser öffnen: [http://localhost:8080](http://localhost:8080)

Alternativ kann `index.html` direkt geöffnet werden. Ein lokaler Webserver ist für browsernahes Testen empfehlenswert.

## Auf GitHub Pages veröffentlichen

1. Den Inhalt dieses Ordners in ein neues GitHub-Repository hochladen.
2. Im Repository **Settings → Pages** öffnen.
3. Unter **Build and deployment** die Option **Deploy from a branch** wählen.
4. Branch `main` und Ordner `/ (root)` auswählen und speichern.

Die Seite benötigt keinen Build-Schritt und kein Backend.

## Bedienung

- **START VICE_CHAAT.EXE** startet Animation und Musik.
- Die Musik beginnt erst nach dem Klick auf **START VICE_CHAAT.EXE**.
- Die Seite respektiert automatisch die Systemeinstellung für reduzierte Bewegung.
- In der Party-Konsole führt `help` zu den verfügbaren Befehlen.
- Der Konami-Code löst das geheime Samosa-Unwetter aus.

## Lizenzhinweis

Grafik, Animation, Texte und Musik werden vollständig durch den enthaltenen Quellcode erzeugt. Es werden keine fremden Bild-, Font- oder Audio-Assets geladen.
