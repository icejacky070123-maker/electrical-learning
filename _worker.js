const SESSION_COOKIE = "__Host-study-session";
const LOGIN_PATH = "/__login";
const SESSION_SECONDS = 7 * 24 * 60 * 60;
const encoder = new TextEncoder();
const securityHeaders = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow"
};

function textResponse(body, status) {
  return new Response(body, { status, headers: securityHeaders });
}

function loginPage(status = 401) {
  return new Response(`<!doctype html>
<html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>电工学堂登录</title>
<h1>电工学堂</h1>
<form method="post" action="${LOGIN_PATH}">
  <label for="password">访问口令</label>
  <input id="password" name="password" type="password" autocomplete="current-password" required maxlength="128">
  <button type="submit">登录</button>
</form>
<p>${status === 403 ? "口令不正确，请重试。" : "请联网登录后下载离线课件。"}</p>`, {
    status,
    headers: {
      ...securityHeaders,
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "default-src 'none'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"
    }
  });
}

function signingKey(secret) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), {
    name: "HMAC",
    hash: "SHA-256"
  }, false, ["sign", "verify"]);
}

function sessionMessage(url, expiry) {
  return encoder.encode(`study-session:v1:${url.origin}:${expiry}`);
}

async function hasSession(request, url, key) {
  const cookie = request.headers.get("Cookie") || "";
  const token = cookie.match(/(?:^|;\s*)__Host-study-session=(\d{10})\.([A-Za-z0-9_-]{43})(?=;|$)/);
  if (!token || Number(token[1]) <= Date.now() / 1000) return false;
  const binary = atob(token[2].replace(/-/g, "+").replace(/_/g, "/"));
  const signature = Uint8Array.from(binary, character => character.charCodeAt(0));
  return crypto.subtle.verify("HMAC", key, signature, sessionMessage(url, token[1]));
}

async function login(request, url, key) {
  if (request.headers.get("Origin") !== url.origin ||
      !request.headers.get("Content-Type")?.startsWith("application/x-www-form-urlencoded")) {
    return textResponse("Forbidden", 403);
  }
  const reader = request.body?.getReader();
  if (!reader) return textResponse("Bad request", 400);
  const body = new Uint8Array(1024);
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (size + value.length > body.length) {
      await reader.cancel();
      return textResponse("Request too large", 413);
    }
    body.set(value, size);
    size += value.length;
  }
  const password = new URLSearchParams(new TextDecoder().decode(body.subarray(0, size))).get("password");
  if (!password || password.length < 32 || password.length > 128) return loginPage(403);
  const challenge = encoder.encode("study-password-check:v1");
  const expected = await crypto.subtle.sign("HMAC", key, challenge);
  if (!await crypto.subtle.verify("HMAC", await signingKey(password), expected, challenge)) {
    return loginPage(403);
  }
  const expiry = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, sessionMessage(url, expiry)));
  const encoded = btoa(String.fromCharCode(...signature)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const token = `${expiry}.${encoded}`;
  return new Response(null, {
    status: 303,
    headers: {
      ...securityHeaders,
      Location: "/",
      "Set-Cookie": `${SESSION_COOKIE}=${token}; Path=/; Max-Age=${SESSION_SECONDS}; Secure; HttpOnly; SameSite=Strict`
    }
  });
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const secret = env.STUDY_PASSWORD;
      if (typeof secret !== "string" || !secret) {
        return textResponse("Site locked: access secret missing", 503);
      }
      if (!/^[!-~]{32,128}$/.test(secret)) {
        return textResponse("Site locked: access secret format invalid", 503);
      }
      const key = await signingKey(secret);
      if (url.pathname === LOGIN_PATH && request.method === "POST") {
        return await login(request, url, key);
      }
      if (!["GET", "HEAD"].includes(request.method)) return textResponse("Method not allowed", 405);
      if (url.pathname === LOGIN_PATH) return loginPage();
      if (!await hasSession(request, url, key)) {
        return request.headers.get("Sec-Fetch-Mode") === "navigate" ? loginPage() : textResponse("Unauthorized", 401);
      }
      const headers = new Headers(request.headers);
      headers.delete("Cookie");
      const asset = await env.ASSETS.fetch(new Request(request, { headers }));
      const response = new Response(asset.body, asset);
      for (const [name, value] of Object.entries(securityHeaders)) response.headers.set(name, value);
      return response;
    } catch {
      return textResponse("Site temporarily unavailable", 503);
    }
  }
};
