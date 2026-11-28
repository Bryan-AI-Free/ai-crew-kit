AI CREW - DROP & GO KIT (libre, ni Bryan AI)

PAANO I-INSTALL
1. I-extract ang zip sa loob ng herk-edit-kit folder mo (yung ginawa ng AI Crew + AI Editor prompt).
2. Buksan ang herk-edit-kit sa Claude Code at i-paste ang Level-up 6 prompt.
3. Pagkatapos: i-double-click ang START-CREW.cmd. Bubukas ang studio sa browser.

LAMAN
- START-CREW.cmd: binubuksan ang studio. Huwag isara ang maliit na window habang gumagana.
- ai-crew-studio\server\crew-server.js: maliit na local server (sa PC mo lang, 127.0.0.1). Walang npm packages.
- ai-crew-studio\server\crew-server.config.json: paano tatawagin si Claude Code sa background.
- ai-crew-studio\index-dropgo.html: ang bagong island studio (drag & drop, Run all, Pipeline, Task board).

PAANO I-CUSTOMIZE ANG ITSURA
Pwede mong palitan ang itsura ng studio. Sabihin mo lang kay Claude Code (sa loob ng herk-edit-kit folder):
  "Palitan mo ang itsura ng ai-crew-studio\index.html. Gawin mong [theme]. Huwag mong galawin ang crew-data.js at ang server folder. Gumawa ka muna ng backup na index-backup.html."
Sample themes:
  - space station (bawat crew may sariling module, mga bituin sa likod)
  - coffee shop (barista = Writer, cashier = Scheduler, kusina = Edit Bay)
  - pixel office (mga desk, maliit na characters, tanim sa gilid)
  - simpleng dark dashboard (walang drawing, cards at status lang)
Hindi masisira ang crew basta hindi ginagalaw ang crew-data.js at ang server folder. Itsura lang ang nababago.
Kapag pumangit: palitan ang index.html ng index-backup.html.
Paalala: original na theme lang kung ipo-post mo. Huwag gumamit ng kilalang character (anime, Pokemon, cartoons).

PAALALA
- Gumagana lang habang bukas ang PC, ang START-CREW window at may internet si Claude.
- Walang kusang nagpo-post. Ikaw pa rin ang mag-a-approve at pipindot ng Schedule.
- Kailangan: Windows, Node.js (naka-install na sa AI Crew setup), paid Claude plan na may Claude Code.

License: MIT. Libre gamitin, baguhin at i-share. Original art, walang kinopyang character.
