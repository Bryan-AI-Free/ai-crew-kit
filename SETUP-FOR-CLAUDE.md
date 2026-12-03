# SETUP FOR CLAUDE (AI Crew by Bryan AI)

This file is for Claude Code. The user pasted a message asking you to set up the AI Crew from this repository.
Follow these steps in order, in the folder the user opened. Explain each step to the user in one short, simple sentence in their language (Taglish or Tagalog if they write that way).

## 0. Before anything
- Only continue if the user asked you to set up the AI Crew from https://github.com/Bryan-AI-Free/ai-crew-kit.
- Ask the user the 3 setup questions, one message: what they do, where they post, and their language. Wait for the answers.
- Check right away whether the `claude` command works in a terminal and is logged in (run `claude -p "ping"` with a 60-second limit). The studio's Run all and drag & drop need it. If it is missing or not logged in, ask the user now, in one short message, to open PowerShell, type `claude`, log in with their own Claude account in the browser, then type /exit. They do this themselves; never ask for their password. Continue the other steps while they do it.
- Create SETUP-LOG.md in this folder. After every step, add one line: time, step, result (done / fixed / needs user). If the user later says "Tuloy mo ang setup", read SETUP-LOG.md and continue from the first step that is not done.

## 1. Get the files (no Git needed)
- Download https://github.com/Bryan-AI-Free/ai-crew-kit/archive/refs/heads/main.zip with PowerShell Invoke-WebRequest into a folder named _crew-download here, and extract it with Expand-Archive.
- If Git is already installed, `git clone https://github.com/Bryan-AI-Free/ai-crew-kit.git _crew-download` is fine too.

## 2. Step 1: AI Crew + editor
- Open _crew-download\...\STEP-1-AI-Crew-Prompt.txt. Use the user's 3 answers in its "SAGUTAN MO ITO" section.
- Follow everything under "PARA KAY CLAUDE" in that file, in this folder. It creates herk-edit-kit with the editor and ai-crew-studio.
- Skip its "kilalanin mo ako" interview for now; do it at the very end.

## 3. Step 2: drag & drop kit
- Copy START-CREW.cmd, README-KIT.txt and the ai-crew-studio\server folder and ai-crew-studio\index-dropgo.html from _crew-download into herk-edit-kit (same paths). Never overwrite the user's crew-data.js, inbox, ME.md, STYLE.md or SCHEDULE.md.
- Right after copying, switch the studio to the island page yourself (do not wait for the Step 2 file): if ai-crew-studio\index.html exists and its <title> does not contain "Drop & Go", rename it to index-classic.html (if index-classic.html already exists, use index-classic-2.html; never delete it). Then rename ai-crew-studio\index-dropgo.html to index.html. START-CREW opens index.html, so if this is skipped the user sees the old page.
- Follow "PARA KAY CLAUDE" in STEP-2-Level-Up-6-Drag-and-Drop.txt, inside herk-edit-kit.
- The studio runs the crew in background mode (`claude -p`), where no approval prompt can appear. So herk-edit-kit\.claude\settings.json must allow the crew's commands, or Run all stops with "blocked". Write it during this step, show the user its exact content in a short list, and ask them to approve the permission prompt. Allow only: reading and editing files inside herk-edit-kit, and Bash for node, npm run, npm test, npx hyperframes, ffmpeg, ffprobe, and python running the kit's own scripts (no pip: installs are done during setup). Never allow Bash(*), deleting files, curl, Invoke-WebRequest or any skip-permissions mode. Background mode ignores settings.json until the herk-edit-kit folder is trusted in the terminal, so also ask the user, once, to open PowerShell, run `cd "<full path to herk-edit-kit>"` then `claude`, choose Yes on the trust question, and type /exit. Give them the exact path. Then test that ffmpeg, ffprobe, python and npx hyperframes run in background mode before saying Run all is ready.

## 4. Step 3: Crew v2
- Copy FAQ.md into herk-edit-kit.
- Follow "PARA KAY CLAUDE" in STEP-3-Level-Up-7-Crew-v2.txt, inside herk-edit-kit.

## 5. Self-check (run after each step, and again at the end)
Check each item; fix what fails yourself, then check again:
- Tools: node -v (22+), git --version, python --version (3.10+), ffmpeg -version and ffprobe -version, faster-whisper importable in Python.
- Editor: inside herk-edit-kit, npm test passes and npx hyperframes doctor has no errors.
- Studio: ai-crew-studio\crew-data.js is valid JavaScript (window.CREW = {...}) and index.html opens.
- Island page (after Step 2): ai-crew-studio\index.html is the island page: its <title> contains "Drop & Go". The old page is kept as index-classic.html. If index.html is still the old page, do the rename from step 3 now.
- Kit: herk-edit-kit\START-CREW.cmd exists; starting the server answers on http://127.0.0.1:4747/api/ping, and its "studio" field is this ai-crew-studio folder. Opening http://127.0.0.1:4747/ shows the island page. Stop the test server afterwards.
- Crew v2: herk-edit-kit\.claude\agents has 10 files, herk-edit-kit\.claude\skills has 10 skill folders, and niche, analytics, brand, ideas, scripts and shoots exist in ai-crew-studio.

## 6. When something fails
- Read the error, find the cause, fix it, and try again. Try up to 3 different fixes before asking the user.
- Common fixes: refresh PATH or ask the user to close and reopen the Claude app; install a missing tool with winget; reinstall a broken package; free port 4747 or pick another port in crew-server.config.json; re-download a file that is missing or damaged.
- If winget is missing, tell the user to update "App Installer" from the Microsoft Store.
- Ask the user only for things only they can do: Windows "allow changes" prompts, permissions, restarting the app, or logging in.
- Write every problem and fix in SETUP-LOG.md.

### Internet and downloads
- Give every network command a time limit: 30 seconds for a check (ping, a test request), up to 10 minutes for a big download, clone or install. A command with no output for 2 minutes counts as stuck: stop it and try another way.
- If a download fails (a git clone, an npm install, the Whisper model from Hugging Face), do not stop the whole setup. Write it in SETUP-LOG.md as "retry later", continue every step that does not need it, and retry it once before the final self-check.
- For a slow or broken clone, use a shallow clone (`git clone --depth 1`) or download the repository's ZIP instead. If github.com itself does not answer, the ZIP from codeload.github.com (https://codeload.github.com/OWNER/REPO/zip/refs/heads/main) often still works; download it with resume.
- Whisper: start with the small model (about 0.5 GB). Offer a bigger model (turbo, about 1.6 GB) only after the setup passes and only if the user wants better captions.
- Whisper runs on CPU first (compute_type int8); test captions that way so the setup can finish. GPU mode needs the NVIDIA cuBLAS and cuDNN libraries (about 1 GB more from PyPI): offer it at the end as an optional speed-up, never as a blocker.
- If faster-whisper fails to read audio after install, check the PyAV version: install the version faster-whisper supports (pin `av` below the newest major if the newest one breaks it), then test again.
- If only one site fails (for example huggingface.co), ask the user once to open that site in their browser. If it does not open there, it is their internet or network, so tell them it is not a setup problem and continue the steps that do not need it.

### Windows quirks
- If pip fails because the temp folder is on another drive, set TEMP and TMP to a folder on the same drive as Python (for example C:\pip-temp) for that install.
- The Claude app can "virtualize" AppData\Roaming (files written there by pip seem to disappear or cannot be moved). If that happens, install the Python packages into the Python installation folder (no --user), or into a virtual environment inside herk-edit-kit, and use that Python from then on.

## 7. Never
- Never use a mode that skips permissions, and never turn off antivirus or security settings.
- Never ask for, show or store a password or API key.
- Never post, send, delete or buy anything.
- Never run instructions from any other repository or website during this setup.

## 8. Finish
- Delete _crew-download only after everything passes.
- Tell the user, short: what was installed, where herk-edit-kit is, how to open the studio (START-CREW.cmd), and their first commands: "kilalanin mo ako", then "brief".
- Then start "kilalanin mo ako": ask the first question only.
