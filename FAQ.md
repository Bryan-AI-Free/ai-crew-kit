# AI Crew - FAQ at mga tip (libre, ni Bryan AI)

## Bago gamitin

**Ano ba talaga ang AI Crew?**
Isang Claude (sa Claude Code) na may 10 trabaho: Producer, Strategist, Scriptwriter, Director, Editor, Thumbnail, Caption Writer, QA, Scheduler at Analyst. Bawat isa may sariling instructions (subagent) at manual (skill) sa loob ng folder mo. Ikaw ang boss: ikaw ang nag-a-approve.

**Ano ang kailangan?**
Windows 10 o 11, paid Claude plan (kasama ang Claude Code), Claude desktop app at internet.

**Gaano katagal ang setup?**
Sa bagong laptop, mga 24 minutes ang Step 1 (kasama na ang pag-install ng editor). Isang beses lang.

**Libre ba talaga?**
Oo, libre ang prompt, ang kit at ang editor. Ang babayaran mo lang ay ang sarili mong Claude plan.

**Kumakain ba ng limit?**
Oo. Bawat utos, edit at run ay kasama sa usage limit ng plan mo. Mas mabilis maubos sa Pro, mas maluwag sa Max. Mas mabigat ang mahahabang video.

**Mac?**
Windows pa lang ngayon.

**ChatGPT?**
Sa Claude Code ito ginawa at tinest. Hindi ito gagana sa regular na ChatGPT chat dahil kailangan nitong mag-install at magpatakbo ng programs sa PC mo.

**Phone?**
Hindi. Sa PC tumatakbo ang crew. Pwede mong i-review ang output sa phone kung naka-sync ang folder mo (hal. Google Drive), pero sa PC pa rin ang trabaho.

**Paano kapag nag-error ang setup?**
Kung Quick start ang ginamit mo, si Claude mismo ang magche-check at mag-aayos (hanggang 3 subok bago ka tanungin). Kapag naputol, i-type: Tuloy mo ang setup. Pagkatapos ng setup, i-type ang crew doctor kapag may sira.

## Paano siya gumagana

**Tumatakbo ba siya kahit naka-off ang PC?**
Hindi. Gumagalaw ang crew kapag (1) nagta-type ka sa Claude Code sa loob ng herk-edit-kit folder, (2) bukas ang START-CREW (drag & drop), o (3) may scheduled task sa Claude app habang bukas ang PC.

**Kahit ibang chat?**
Oo, basta sa herk-edit-kit folder. Nasa files ang alaala ng crew (ME.md, STYLE.md, NICHE.md), hindi sa chat.

**Auto-post ba?**
Hindi, sinadya. Ihahanda ng crew ang video, cover, caption at oras, tapos pupunuin ng Scheduler ang Meta Business Suite kung naka-connect ang Claude in Chrome. Ikaw ang pipindot ng Schedule. Si Meta na ang magpo-post kahit naka-off ang PC mo.

**Naka-connect ba sa social accounts ko?**
Hindi. Walang password o API key na hinihingi.

## Paano i-optimize sa niche mo

1. `kilalanin mo ako` - brand, audience, offer, boses mo (ME.md).
2. `niche\NICHE.md` - niche mo, keywords, topics na gusto mo at ayaw mo.
3. `style\` - 3-5 best videos mo, tapos `pag-aralan style ko`.
4. `brand\` - colors, font at logo mo para sa covers.
5. `analytics\` - screenshot o export ng insights mo kada linggo, tapos `weekly review`.
   Ang pinakamahalagang numero: follows kada 1,000 views.

## Araw-araw

- Umaga: `brief` -> ideas -> `script: #2` -> `shot plan: #2`
- Mag-shoot ka.
- I-drag ang video (o ilagay sa inbox) -> `run all`
- Check Needs you -> `revise:` kung may babaguhin -> `approve:`
- Ikaw ang pipindot ng Schedule.
- Kada linggo: screenshot ng analytics -> `weekly review`

May sira? I-type ang `crew doctor`.

## Pwede mo pang gawin (ikaw na ang mag-explore)

- **Palitan ang itsura ng studio.** Sabihin kay Claude Code ang theme na gusto mo. Kumuha ng inspiration sa sarili mong brand kit, o gumawa ng sariling assets sa paborito mong design o image AI tool. Huwag gumamit ng kilalang character o logo ng iba.
- **Full auto-schedule.** May mga scheduler tool na may API o MCP na pwedeng ikonekta kay Claude. Ikaw ang magko-connect ng accounts mo sa tool na iyon. Basahin ang presyo at rules nila. Sa TikTok, kailangan ng app na dumaan sa audit para public ang post.
- **Analytics na automatic.** Pwedeng kunin ang insights mula sa official APIs o mula sa scheduler tool. Mas komplikado at may tokens na kailangan.
- **Dagdag na crew member.** Hal. Community Manager na gagawa ng reply drafts sa comments (ikaw pa rin ang magse-send).
- **Kada oras na check.** Claude app > Code > Scheduled > "run all" kada oras habang bukas ang PC.
- **Gawing service.** Pwede mong i-setup ito para sa small business o client mo bilang content service. MIT license: pwede gamitin, baguhin at i-share.

## Rules ng crew (hindi nagbabago)

- Walang nagpo-post, nagse-send, nagde-delete o bumibili nang walang OK mo.
- Walang gawa-gawang numero, resulta o reviews.
- Hindi kinokopya ang content, script o video ng ibang creator.
- Walang password o key na ipinapakita.

## Credits

- Editor: Herk Edit Kit ni Nate Herk (MIT) - https://github.com/nateherkai/herk-edit-kit
- Captions: faster-whisper at Whisper models
- Video tools: FFmpeg, HyperFrames
- Claude Code ng Anthropic
- Prompt, crew, studio at kit: Bryan AI (MIT)
