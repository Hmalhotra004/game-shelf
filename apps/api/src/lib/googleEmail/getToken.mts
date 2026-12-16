import { exec } from "node:child_process";
import http from "node:http";

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID!;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET!;
const REDIRECT_URI = "http://localhost:3000/oauth2callback";
const SCOPE = "https://www.googleapis.com/auth/gmail.send";

const authUrl =
  "https://accounts.google.com/o/oauth2/v2/auth?" +
  new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: SCOPE,
    access_type: "offline", // needed to get a refresh token
    prompt: "consent", // forces a refresh token to be issued
  });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url!, "http://localhost:3000");
  if (url.pathname !== "/oauth2callback") return res.end();

  const code = url.searchParams.get("code");
  if (!code) {
    res.end("No code returned: " + url.searchParams.get("error"));
    return;
  }

  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      redirect_uri: REDIRECT_URI,
      grant_type: "authorization_code",
    }),
  });
  const tokens = await r.json();
  console.log(tokens); // access_token, refresh_token, expires_in, scope

  res.end("Done. Check your terminal. You can close this tab.");
  server.close();
});

server.listen(3000, () => {
  console.log("Opening browser...\n", authUrl);
  const open =
    process.platform === "win32"
      ? "start"
      : process.platform === "darwin"
        ? "open"
        : "xdg-open";
  exec(`${open} "${authUrl}"`);
});
