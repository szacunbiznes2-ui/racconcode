# Raccoon Code

1. Wrzuć pliki na GitHuba (repo, gałąź main) i zaimportuj repo w Vercel (Framework: Other).
2. https://discord.com/developers/applications → New Application → OAuth2: skopiuj Client ID i Client Secret, dodaj Redirect `https://TWOJA-DOMENA/api/auth`.
3. GitHub → Settings → Developer settings → Fine-grained token: tylko to repo, Contents: Read and write.
4. Vercel → Settings → Environment Variables, potem Redeploy:

| Nazwa | Wartość |
|---|---|
| SITE_URL | https://TWOJA-DOMENA (bez / na końcu) |
| DISCORD_CLIENT_ID | już wpisane w kodzie |
| DISCORD_CLIENT_SECRET | z Discorda |
| SESSION_SECRET | długi losowy ciąg (min. 32 znaki) |
| GITHUB_TOKEN | token z punktu 3 |
| GITHUB_REPO | nick/nazwa-repo |
| GUILD_ID | już wpisane w kodzie |
| TEAM_ROLE_ID | już wpisane w kodzie |
| ADMIN_ROLE_ID | ID rangi admina (opcjonalnie) |
| ADMIN_IDS | Twoje ID Discord |
| TEAM_IDS | ID osób bez rangi (opcjonalnie) |

Rangi są w api/_lib.js: właściciel i zarząd to admini, reszta dodaje tylko w kategoriach swoich rang (plus Strona i Inne). Panel jest pod adresem /panel. ID rangi i serwera skopiujesz po włączeniu trybu dewelopera w Discordzie. Zmiana rangi działa po ponownym zalogowaniu (sesja trwa 24 h).

Panel zapisuje zmiany jako commity, więc przed własnym `git push` zrób `git pull`.
