#!/usr/bin/env python3
"""CozyAi multi-product price collector.

Fetches public App Store / Google Play subscription prices for AI apps,
converts them to CNY, detects changes, and writes assets/prices.json.

App Store prices are read from Apple's public product JSON using the
X-Apple-Store-Front header (works from mainland China). Google Play is
only reachable from outside the firewall, so its failures are non-fatal:
previous Play data is kept and marked stale.
"""

import argparse
import json
import os
import re
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/158.0 Safari/537.36"
)
APPLE_URL = "https://apps.apple.com/us/app/id{ios}"
PLAY_URL = "https://play.google.com/store/apps/details?id={pkg}&gl={gl}&hl=en"
FX_URL = "https://open.er-api.com/v6/latest/CNY"

# code, name, currency, Apple storefront id, Apple language id, tax, risk
APPLE_REGIONS = [
    ("PH", "菲律宾", "PHP", 143474, 2, "已含 12% 增值税", "medium"),
    ("BR", "巴西", "BRL", 143503, 2, "州税（ICMS）7–25% 不同", "low"),
    ("CA", "加拿大", "CAD", 143455, 6, "各省 5–15% GST/HST 不同；标价不含税", "low"),
    ("PK", "巴基斯坦", "PKR", 143477, 2, "数字服务销售税按省 15–16% 不同", "medium"),
    ("JP", "日本", "JPY", 143462, 9, "已含 10% 消费税", "low"),
    ("TR", "土耳其", "TRY", 143480, 2, "已含 20% 增值税", "medium"),
    ("AU", "澳大利亚", "AUD", 143460, 2, "已含 10% GST", "low"),
    ("AR", "阿根廷", "USD", 143505, 2, "已含 21% IVA", "medium"),
    ("US", "美国", "USD", 143441, 19, "各州销售税 0–10% 不同", "low"),
    ("BO", "玻利维亚", "USD", 143556, 2, "已含 13% IVA", "medium"),
    ("MX", "墨西哥", "MXN", 143468, 2, "已含 16% IVA", "low"),
    ("TH", "泰国", "THB", 143475, 2, "已含 7% 增值税", "low"),
    ("TW", "台湾", "TWD", 143470, 2, "已含 5% 增值税", "low"),
    ("IN", "印度", "INR", 143467, 2, "已含 18% GST", "low"),
    ("KR", "韩国", "KRW", 143466, 2, "已含 10% 增值税", "low"),
    ("NG", "尼日利亚", "NGN", 143561, 2, "已含 7.5% 增值税", "medium"),
    ("SG", "新加坡", "SGD", 143464, 19, "已含 9% 消费税", "low"),
    ("DE", "德国", "EUR", 143443, 4, "已含 19% 增值税", "low"),
    ("FR", "法国", "EUR", 143442, 3, "已含 20% 增值税", "low"),
    ("GB", "英国", "GBP", 143444, 2, "已含 20% 增值税", "low"),
    ("DK", "丹麦", "DKK", 143458, 2, "已含 25% 增值税", "low"),
]

# code, name, Play gl code, currency, tax, risk
PLAY_REGIONS = [
    ("BR", "巴西", "BR", "BRL", "各州税率不同；无全国统一增值税", "low"),
    ("ID", "印度尼西亚", "ID", "IDR", "已含 11% 增值税", "medium"),
    ("LK", "斯里兰卡", "LK", "LKR", "已含 18% 增值税", "medium"),
    ("CA", "加拿大", "CA", "CAD", "各省 5–15% GST/HST 不同", "low"),
    ("BO", "玻利维亚", "BO", "BOB", "已含 13% IVA", "medium"),
    ("EG", "埃及", "EG", "EGP", "已含 14% 增值税", "medium"),
    ("VN", "越南", "VN", "VND", "已含 10% 增值税", "medium"),
    ("MX", "墨西哥", "MX", "MXN", "已含 16% IVA", "low"),
    ("US", "美国", "US", "USD", "各州销售税 0–10% 不同", "low"),
    ("AU", "澳大利亚", "AU", "AUD", "已含 10% GST", "low"),
    ("NG", "尼日利亚", "NG", "NGN", "已含 7.5% 增值税", "medium"),
    ("PK", "巴基斯坦", "PK", "PKR", "数字服务销售税按省 15–16% 不同", "medium"),
    ("PH", "菲律宾", "PH", "PHP", "已含 12% 增值税", "medium"),
    ("TR", "土耳其", "TR", "TRY", "已含 20% 增值税", "medium"),
    ("CO", "哥伦比亚", "CO", "COP", "已含 19% IVA", "medium"),
    ("JP", "日本", "JP", "JPY", "已含 10% 消费税", "low"),
    ("ZA", "南非", "ZA", "ZAR", "已含 15% 增值税", "low"),
    ("PL", "波兰", "PL", "PLN", "已含 23% 增值税", "low"),
    ("BG", "保加利亚", "BG", "EUR", "已含 20% 增值税", "low"),
    ("FR", "法国", "FR", "EUR", "已含 20% 增值税", "low"),
    ("DE", "德国", "DE", "EUR", "已含 19% 增值税", "low"),
    ("DK", "丹麦", "DK", "DKK", "已含 25% 增值税", "low"),
    ("IN", "印度", "IN", "INR", "已含 18% GST", "medium"),
    ("GB", "英国", "GB", "GBP", "已含 20% 增值税", "low"),
    ("HU", "匈牙利", "HU", "HUF", "已含 27% VAT", "low"),
]

PRODUCTS = [
    {
        "slug": "chatgpt", "name": "ChatGPT", "developer": "OpenAI",
        "ios": 6448311069, "play": "com.openai.chatgpt",
        "plans": [
            {"key": "plus", "label": "Plus", "offer": "oai_chatgpt_plus_1999_1m", "name": "ChatGPT Plus"},
            {"key": "pro5x", "label": "Pro 5x", "offer": "oai_chatgpt_pro_10000_1m", "name": "ChatGPT Pro 100"},
            {"key": "pro20x", "label": "Pro 20x", "offer": "oai_chatgpt_pro_20000_1m", "name": "ChatGPT Pro 200"},
            {"key": "pro500", "label": "Pro 500", "offer": "oai_chatgpt_pro_50000_1m", "name": "ChatGPT Pro 500"},
        ],
    },
    {
        "slug": "claude", "name": "Claude", "developer": "Anthropic",
        "ios": 6473753684, "play": "com.anthropic.claude",
        "plans": [
            {"key": "pro", "label": "Pro", "offer": "com.anthropic.claude.pro.monthly.ios", "name": "Claude Pro - Monthly"},
            {"key": "max", "label": "Max", "offer": "com.anthropic.claude.max_20250402_5x.monthly.ios", "name": "Claude Max - Monthly"},
            {"key": "ultra", "label": "Ultra", "offer": "com.anthropic.claude.max_20250402_20x.monthly.ios", "name": "Claude Ultra - Monthly"},
        ],
    },
    {
        "slug": "gemini", "name": "Gemini", "developer": "Google",
        "ios": 6477489729, "play": "com.google.android.apps.bard",
        "plans": [
            {"key": "plus", "label": "AI Plus", "offer": "com.google.gemini.helium.m", "name": "Google AI Plus (400 GB)"},
            {"key": "pro", "label": "AI Pro", "offer": "com.google.gemini.2tb.ai.m", "name": "Google AI Pro (5 TB)"},
            {"key": "ultra", "label": "AI Ultra", "offer": "com.google.gemini.30tb.ai.pro.m.iog", "name": "Google AI Ultra (30 TB)"},
        ],
    },
    {
        "slug": "grok", "name": "Grok", "developer": "xAI",
        "ios": 6670324846, "play": "ai.x.grok",
        "plans": [
            {"key": "super", "label": "SuperGrok", "offer": "grok.pro.monthly.30", "name": "SuperGrok"},
            {"key": "plus", "label": "SuperGrok Plus", "offer": "grok.plus.monthly.100", "name": "SuperGrok Plus"},
            {"key": "heavy", "label": "SuperGrok Heavy", "offer": "supergrok.pro.monthly.300", "name": "SuperGrok Heavy"},
        ],
    },
    {
        "slug": "glm", "name": "GLM", "developer": "智谱 AI",
        "ios": 6450893458, "play": None,
        "plans": [
            {"key": "member", "label": "会员", "offer": "cn.chatglm.1stv1conmonth29yuan", "name": "连续包月会员"},
            {"key": "svip", "label": "SVIP", "offer": "cn.chatglm.sv1conmonth229yuan", "name": "清言SVIP连续包月"},
        ],
    },
    {
        "slug": "leonardo-ai", "name": "Leonardo AI", "developer": "Leonardo.Ai",
        "ios": 1662773014, "play": "ai.leonardo.leonardo",
        "plans": [
            {"key": "essential", "label": "Essential", "offer": "BASIC", "name": "Essential"},
            {"key": "premium", "label": "Premium", "offer": "STANDARD", "name": "Premium"},
            {"key": "ultimate", "label": "Ultimate", "offer": "PRO", "name": "Ultimate"},
        ],
    },
    {
        "slug": "character-ai", "name": "Character.AI", "developer": "Character.AI",
        "ios": 1671705818, "play": "ai.character.app",
        "plans": [
            {"key": "plus", "label": "c.ai+", "offer": "character.ai_plus_999", "name": "Character.AI+"},
        ],
    },
    {
        "slug": "perplexity", "name": "Perplexity", "developer": "Perplexity AI",
        "ios": 1668000334, "play": "ai.perplexity.app.android",
        "plans": [
            {"key": "pro", "label": "Professional", "offer": "pro_20_m_new", "name": "Perplexity Pro"},
            {"key": "max", "label": "Max", "offer": "ios_max_200_m", "name": "Perplexity Max"},
        ],
    },
    {
        "slug": "copilot", "name": "Microsoft Copilot", "developer": "Microsoft",
        "ios": 541164041, "play": "com.microsoft.bing",
        "plans": [
            {"key": "premium", "label": "M365 Premium", "offer": "com.microsoft.office.officemobile.Premium.monthly", "name": "Microsoft 365 Premium Monthly"},
        ],
    },
    {
        "slug": "manus", "name": "Manus", "developer": "Butterfly Effect",
        "ios": 6740909540, "play": "tech.butterfly.app",
        "plans": [
            {"key": "plus", "label": "Plus", "offer": "tech.butterfly.app.ios.casual", "name": "Manus Plus - Monthly"},
        ],
    },
    {
        "slug": "kimi", "name": "Kimi", "developer": "Moonshot AI",
        "ios": 6474233312, "play": "com.moonshot.kimichat",
        "plans": [
            {"key": "plus", "label": "Plus", "offer": "plus_oversea_v4_0", "name": "Plus"},
            {"key": "pro", "label": "Pro", "offer": "pro_oversea_v4_0", "name": "Pro"},
            {"key": "max", "label": "Max", "offer": "max_oversea_v4_0", "name": "Max"},
        ],
    },
    {
        "slug": "poe", "name": "Poe", "developer": "Quora",
        "ios": 1640745955, "play": "com.poe.android",
        "plans": [
            {"key": "monthly", "label": "Monthly", "offer": "com.quora.app.poe.monthly_subscription", "name": "Poe Monthly Subscription"},
        ],
    },
    {
        "slug": "kling-ai", "name": "Kling AI", "developer": "Kuaishou",
        "ios": 6738049229, "play": "kling.ai.video.chat",
        "plans": [
            {"key": "standard", "label": "Standard", "offer": "vip_sub_monthly_apple", "name": "Standard plan (monthly)"},
            {"key": "pro", "label": "Pro", "offer": "svip_sub_monthly_apple", "name": "Pro plan (monthly)"},
        ],
    },
    {
        "slug": "dreamina", "name": "Dreamina", "developer": "ByteDance",
        "ios": 6749606485, "play": "com.lemon.dreamina",
        "plans": [
            {"key": "basic", "label": "Basic", "offer": "dreamina.online.standard.monthly.discount0.19", "name": "Basic Monthly Subscription"},
            {"key": "advanced", "label": "Advanced", "offer": "dreamina.online.max.monthly.discount5", "name": "Advanced Monthly Subscription"},
        ],
    },
    {
        "slug": "runwayml", "name": "RunwayML", "developer": "Runway",
        "ios": 1665024375, "play": "com.runwayml.prod",
        "plans": [
            {"key": "standard", "label": "Standard", "offer": "com.runwayml.mobiletest.standard.monthly", "name": "Standard - Monthly"},
            {"key": "pro", "label": "Pro", "offer": "com.runwayml.mobiletest.pro.monthly", "name": "Pro - Monthly"},
            {"key": "max", "label": "Max", "offer": "com.runwayml.mobiletest.max.monthly", "name": "Max - Monthly"},
        ],
    },
    {
        "slug": "captions", "name": "Captions", "developer": "Captions",
        "ios": 1541407007, "play": "captions.ai.videoeditor",
        "plans": [
            {"key": "basic", "label": "Basic", "offer": "TranscriptionMonthly", "name": "Captions Basic - monthly"},
            {"key": "max", "label": "Max", "offer": "TranscriptionMaxMonthlyNoTrial", "name": "Captions Max"},
        ],
    },
    {
        "slug": "pollo-ai", "name": "Pollo AI", "developer": "Pollo",
        "ios": 6740024098, "play": "ai.pollo.ai",
        "plans": [
            {"key": "weekly", "label": "Weekly", "offer": "pollo.ios.premium.week1", "name": "Pollo 每周高级版"},
            {"key": "pro", "label": "Pro", "offer": "pollo.ios.pro.month.800", "name": "Pollo Pro - Monthly Plan"},
        ],
    },
    {
        "slug": "heygen", "name": "HeyGen", "developer": "HeyGen",
        "ios": 6711356409, "play": "com.heygen.app",
        "plans": [
            {"key": "creator", "label": "Creator", "offer": "heygen.creator.credit_based.monthly", "name": "HeyGen Creator Credit Monthly"},
        ],
    },
    {
        "slug": "invideo", "name": "invideo AI", "developer": "invideo",
        "ios": 6471394316, "play": "io.invideo.ai",
        "plans": [
            {"key": "plus", "label": "Plus", "offer": "plus_monthly_usd", "name": "Plus"},
        ],
    },
    {
        "slug": "suno", "name": "Suno", "developer": "Suno",
        "ios": 6480136315, "play": "com.suno.android",
        "plans": [
            {"key": "pro", "label": "Pro", "offer": "monthly.pro", "name": "Pro Plan"},
            {"key": "premier", "label": "Premier", "offer": "monthly.premier", "name": "Premier Plan"},
        ],
    },
    {
        "slug": "cursor", "name": "Cursor", "developer": "Anysphere",
        "ios": None, "play": None,
        "plans": [
            {"key": "premium", "label": "Premium", "offer": None, "name": None},
            {"key": "super", "label": "Super", "offer": None, "name": None},
            {"key": "ultra", "label": "Ultra", "offer": None, "name": None},
        ],
    },
    {
        "slug": "github-copilot", "name": "GitHub Copilot", "developer": "GitHub",
        "ios": 1477376905, "play": "com.github.android",
        "plans": [
            {"key": "pro", "label": "Copilot Pro", "offer": "Copilot", "name": "Copilot Pro"},
            {"key": "proplus", "label": "Copilot Pro+", "offer": "CopilotProPlus", "name": "Copilot Pro+"},
            {"key": "max", "label": "Copilot Max", "offer": "CopilotMax", "name": "Copilot Max"},
        ],
    },
    {
        "slug": "replit", "name": "Replit", "developer": "Replit",
        "ios": 1614022293, "play": "com.replit.app",
        "plans": [
            {"key": "core", "label": "Core", "offer": "hacker_pro_1mo_01_19_23", "name": "Replit Core"},
        ],
    },
    {
        "slug": "lovable", "name": "Lovable", "developer": "Lovable",
        "ios": 6757471107, "play": "dev.lovable.build",
        "plans": [
            {"key": "pro", "label": "Pro", "offer": "dev.lovable.plan.pro", "name": "Pro Plan"},
            {"key": "business", "label": "Business", "offer": "dev.lovable.plan.biz", "name": "Business Plan"},
        ],
    },
    {
        "slug": "base44", "name": "Base44", "developer": "Base44",
        "ios": 6757432427, "play": "com.base44.android",
        "plans": [
            {"key": "starter", "label": "Starter", "offer": "base44_starter_monthly", "name": "Starter plan"},
            {"key": "builder", "label": "Builder", "offer": "base44_builder_monthly", "name": "Builder plan"},
            {"key": "pro", "label": "Pro", "offer": "base44_pro_monthly", "name": "Pro plan"},
        ],
    },
    {
        "slug": "le-chat", "name": "Le Chat", "developer": "Mistral AI",
        "ios": 6740410176, "play": "ai.mistral.chat",
        "plans": [
            {"key": "pro", "label": "Pro", "offer": "ai.mistral.chat.pro.mensual", "name": "Vibe Pro"},
        ],
    },
]

PLAY_RANGE_RE = re.compile(
    r'"([^"<>]{1,40}?)\s*-\s*([^"<>]{1,40}?)\s*(?:per item|if billed through Play)"'
)
MAX_CHANGES = 30
JOBS = 16



def http_get(url, headers=None, timeout=30):
    req = urllib.request.Request(url, headers={"User-Agent": UA, **(headers or {})})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", "replace")


def clean_text(s):
    return re.sub(r"\s+", " ", s.replace(" ", " ").replace(" ", " ")).strip()


def parse_amount(text):
    t = re.sub(r"[^0-9.,]", "", text).strip(".,")
    if not t:
        return None
    if "," in t and "." in t:
        if t.rfind(",") > t.rfind("."):
            t = t.replace(".", "").replace(",", ".")
        else:
            t = t.replace(",", "")
    elif "," in t:
        t = t.replace(",", ".") if len(t.rsplit(",", 1)[1]) == 2 else t.replace(",", "")
    elif "." in t:
        if len(t.rsplit(".", 1)[1]) == 3:
            t = t.replace(".", "")
    try:
        return float(t)
    except ValueError:
        return None


def offer_name(buy_params):
    m = re.search(r"offerName=([^&]+)", buy_params or "")
    return m.group(1) if m else ""


def pick_addon(addons, plan):
    offer = plan.get("offer")
    if offer:
        for item in addons:
            if offer_name(item.get("buyParams")) == offer:
                return item
    name = plan.get("name")
    if name:
        for item in addons:
            if clean_text(item.get("name", "")) == name:
                return item
    return None


def fetch_many(items, fn, jobs):
    """Run fn(item) for every item, at most `jobs` at a time, keeping input order."""
    if jobs <= 1 or len(items) <= 1:
        out = []
        for item in items:
            try:
                out.append((item, True, fn(item)))
            except Exception as exc:  # noqa: BLE001
                out.append((item, False, exc))
        return out
    results = [None] * len(items)
    with ThreadPoolExecutor(max_workers=jobs) as pool:
        futures = {pool.submit(fn, item): idx for idx, item in enumerate(items)}
        for fut in as_completed(futures):
            idx = futures[fut]
            try:
                results[idx] = (items[idx], True, fut.result())
            except Exception as exc:  # noqa: BLE001
                results[idx] = (items[idx], False, exc)
    return results


def fetch_apple_product_region(product, region, retries=2):
    code, name, currency, sf_id, lang, tax, risk = region
    headers = {"X-Apple-Store-Front": f"{sf_id}-{lang},29"}
    url = APPLE_URL.format(ios=product["ios"])
    last_err = None
    for attempt in range(retries):
        try:
            data = json.loads(http_get(url, headers=headers, timeout=25))
            meta = data["storePlatformData"]["product-dv"]["meta"]
            if meta["storefront"]["cc"] != code:
                raise ValueError(f"storefront mismatch {meta['storefront']['cc']}")
            addons = data.get("pageData", {}).get("addOns", [])
            prices = {}
            for plan in product["plans"]:
                item = pick_addon(addons, plan)
                if not item:
                    raise ValueError(f"missing plan {plan['key']}")
                amount = parse_amount(item.get("price", ""))
                if amount is None:
                    raise ValueError(f"bad price {item.get('price')!r}")
                prices[plan["key"]] = {"amount": amount, "local": clean_text(item.get("price", ""))}
            return prices
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            if attempt + 1 < retries:
                time.sleep(1.5)
    raise RuntimeError(f"{code}: {last_err}")


def fetch_play_product_region(product, region, retries=2):
    code, name, gl, currency, tax, risk = region
    url = PLAY_URL.format(pkg=product["play"], gl=gl)
    last_err = None
    for attempt in range(retries):
        try:
            html = http_get(url, headers={"Accept-Language": "en-US,en;q=0.9"}, timeout=25)
            m = PLAY_RANGE_RE.search(html)
            if not m:
                raise ValueError("price range not found")
            lo, hi = parse_amount(m.group(1)), parse_amount(m.group(2))
            if lo is None or hi is None or hi < lo:
                raise ValueError(f"bad range {m.group(1)!r}-{m.group(2)!r}")
            return {"min": lo, "max": hi, "local": f"{clean_text(m.group(1))} – {clean_text(m.group(2))}"}
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            if attempt + 1 < retries:
                time.sleep(1.5)
    raise RuntimeError(f"{code}: {last_err}")


def fetch_fx(retries=2):
    last_err = None
    for attempt in range(retries):
        try:
            data = json.loads(http_get(FX_URL, timeout=35))
            rates = data.get("rates") or {}
            if "USD" not in rates:
                raise ValueError("unexpected FX payload")
            return rates, data.get("time_last_update_utc", "")
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            if attempt + 1 < retries:
                time.sleep(2)
    raise RuntimeError(str(last_err))


def to_cny(amount, currency, rates):
    rate = rates.get(currency)
    if not rate:
        raise ValueError(f"no FX rate for {currency}")
    return round(amount / rate, 2)


def load_previous(path):
    try:
        with open(path, encoding="utf-8") as fh:
            return json.load(fh)
    except (OSError, ValueError):
        return None


def build_product_appstore(product, rates, previous_rows, regions):
    prev = {r["code"]: r for r in (previous_rows or [])}
    rows, failed = [], []
    snapshot = datetime.now(timezone.utc).strftime("%m-%d")
    results = fetch_many(regions, lambda region: fetch_apple_product_region(product, region), JOBS)
    for region, ok, value in results:
        code, name, currency, _, _, tax, risk = region
        if not ok:
            failed.append(code)
            if code in prev:
                rows.append(prev[code])
                print(f"[warn] {product['slug']} App Store {code} failed ({value}); keeping previous", file=sys.stderr)
            continue
        prices = {}
        for plan in product["plans"]:
            key = plan["key"]
            prices[key] = {
                "cny": to_cny(value[key]["amount"], currency, rates),
                "local": value[key]["local"],
            }
        rows.append(
            {
                "code": code,
                "name": name,
                "prices": prices,
                "delta": 0,
                "tax": tax,
                "risk": risk,
                "snapshot": snapshot,
            }
        )
    if not rows:
        raise RuntimeError("all App Store regions failed")
    first = product["plans"][0]["key"]
    baseline = next((r for r in rows if r["code"] == "US"), rows[0])
    for row in rows:
        row["delta"] = round((row["prices"][first]["cny"] / baseline["prices"][first]["cny"] - 1) * 100)
    return rows, failed


def build_product_play(product, rates, previous_rows, regions):
    prev = {r["code"]: r for r in (previous_rows or [])}
    rows, failed = [], []
    results = fetch_many(regions, lambda region: fetch_play_product_region(product, region), JOBS)
    for region, ok, value in results:
        code, name, gl, currency, tax, risk = region
        if not ok:
            failed.append(code)
            if code in prev:
                rows.append(prev[code])
                print(f"[warn] {product['slug']} Play {code} failed ({value}); keeping previous", file=sys.stderr)
            continue
        rows.append(
            {
                "code": code,
                "name": name,
                "min": to_cny(value["min"], currency, rates),
                "max": to_cny(value["max"], currency, rates),
                "local": value["local"],
                "delta": 0,
                "tax": tax,
                "risk": risk,
            }
        )
    if not rows:
        raise RuntimeError("all Play regions failed")
    baseline = next((r for r in rows if r["code"] == "US"), rows[0])
    for row in rows:
        row["delta"] = round((row["min"] / baseline["min"] - 1) * 100)
    return rows, failed


def detect_changes(product, new_appstore, new_play, previous):
    if not previous:
        return []
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    changes = []
    prev_app = {r["code"]: r for r in previous.get("appstore", [])}
    for row in new_appstore:
        old = prev_app.get(row["code"])
        if not old:
            continue
        for plan in product["plans"]:
            key = plan["key"]
            old_price = (old.get("prices") or {}).get(key)
            new_price = row["prices"].get(key)
            if not old_price or not new_price:
                continue
            old_local = clean_text(old_price.get("local", ""))
            new_local = clean_text(new_price.get("local", ""))
            old_amount, new_amount = parse_amount(old_local), parse_amount(new_local)
            if old_amount is not None and new_amount is not None:
                if abs(new_amount - old_amount) < 0.005:
                    continue
                pct = round((new_amount / old_amount - 1) * 100, 1) if old_amount else 0
            else:
                if old_local == new_local:
                    continue
                pct = 0
            changes.append(
                {
                    "code": row["code"],
                    "name": row["name"],
                    "date": today,
                    "plan": plan["label"],
                    "from": old_local,
                    "to": new_local,
                    "pct": pct,
                }
            )
    if new_play:
        prev_play = {r["code"]: r for r in previous.get("play", [])}
        for row in new_play:
            old = prev_play.get(row["code"])
            if not old or not old.get("local"):
                continue
            old_local = clean_text(old["local"].split("–")[0])
            new_local = clean_text(row["local"].split("–")[0])
            old_amount, new_amount = parse_amount(old_local), parse_amount(new_local)
            if old_amount is not None and new_amount is not None:
                if abs(new_amount - old_amount) < 0.005:
                    continue
                pct = round((new_amount / old_amount - 1) * 100, 1) if old_amount else 0
            else:
                if old_local == new_local:
                    continue
                pct = 0
            changes.append(
                {
                    "code": row["code"],
                    "name": row["name"],
                    "date": today,
                    "plan": "最低价",
                    "from": old_local,
                    "to": new_local,
                    "pct": pct,
                }
            )
    return changes


def merge_changes(new_changes, previous):
    existing = []
    for change in (previous or {}).get("changes", []):
        change = dict(change)
        change.setdefault("plan", "最低价")
        existing.append(change)
    seen = {(c["code"], c["plan"], c["date"], c["to"]) for c in new_changes}
    merged = list(new_changes) + [c for c in existing if (c["code"], c["plan"], c["date"], c["to"]) not in seen]
    return merged[:MAX_CHANGES]


def main():
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(line_buffering=True)
        except (AttributeError, ValueError):
            pass
    parser = argparse.ArgumentParser(description="Collect CozyAi subscription prices")
    parser.add_argument("--site-dir", default=".", help="directory containing assets/prices.json")
    parser.add_argument("--skip-play", action="store_true", help="skip Google Play (blocked on some networks)")
    parser.add_argument("--products", default="", help="comma-separated product slugs (default: all)")
    parser.add_argument("--regions", default="", help="comma-separated region codes (default: all)")
    parser.add_argument("--dry-run", action="store_true", help="do not write the output file")
    parser.add_argument("--jobs", type=int, default=16, help="parallel requests (default 16)")
    args = parser.parse_args()

    global JOBS
    JOBS = max(1, args.jobs)

    selected = [p for p in PRODUCTS if not args.products or p["slug"] in args.products.split(",")]
    apple_regions = [r for r in APPLE_REGIONS if not args.regions or r[0] in args.regions.split(",")]
    play_regions = [r for r in PLAY_REGIONS if not args.regions or r[0] in args.regions.split(",")]

    out_path = os.path.join(args.site_dir, "assets", "prices.json")
    previous = load_previous(out_path)
    prev_products = {p.get("slug"): p for p in (previous or {}).get("products", [])}
    now = datetime.now(timezone.utc)
    now_iso = now.isoformat(timespec="seconds").replace("+00:00", "Z")

    try:
        rates, rate_asof = fetch_fx()
    except RuntimeError as exc:
        if previous and previous.get("rates"):
            rates, rate_asof = previous["rates"], previous.get("rateAsOf", "")
            print(f"[warn] FX unavailable ({exc}); reusing previous rates", file=sys.stderr)
        else:
            print(f"[error] FX unavailable: {exc}", file=sys.stderr)
            return 1

    sources = dict((previous or {}).get("sources") or {})
    apple_status, play_status = "ok", "ok"
    products_out = []

    for product in selected:
        prev = prev_products.get(product["slug"], {})
        entry = {
            "slug": product["slug"],
            "name": product["name"],
            "developer": product["developer"],
            "plans": [{"key": p["key"], "label": p["label"]} for p in product["plans"]],
            "appstore": prev.get("appstore", []),
            "play": prev.get("play", []),
            "changes": prev.get("changes", []),
        }

        if product.get("ios"):
            try:
                rows, failed = build_product_appstore(product, rates, prev.get("appstore"), apple_regions)
                entry["appstore"] = rows
                if failed:
                    apple_status = "partial"
                print(f"[ok] {product['slug']} App Store: {len(rows)} regions, {len(failed)} failed")
            except Exception as exc:  # noqa: BLE001
                apple_status = "stale" if not entry["appstore"] else "partial"
                print(f"[warn] {product['slug']} App Store failed ({exc}); keeping previous", file=sys.stderr)

        if product.get("play") and not args.skip_play:
            try:
                rows, failed = build_product_play(product, rates, prev.get("play"), play_regions)
                entry["play"] = rows
                if failed:
                    play_status = "partial"
                print(f"[ok] {product['slug']} Play: {len(rows)} regions, {len(failed)} failed")
            except Exception as exc:  # noqa: BLE001
                play_status = "stale" if not entry["play"] else "partial"
                print(f"[warn] {product['slug']} Play failed ({exc}); keeping previous", file=sys.stderr)

        new_changes = detect_changes(product, entry["appstore"], entry["play"] if not args.skip_play else None, prev)
        entry["changes"] = merge_changes(new_changes, prev)
        products_out.append(entry)

    sources["apple"] = {
        "updatedAt": now_iso if apple_status != "stale" else sources.get("apple", {}).get("updatedAt", ""),
        "status": apple_status,
    }
    if args.skip_play:
        sources["play"] = sources.get("play") or {"updatedAt": "", "status": "stale"}
    else:
        sources["play"] = {
            "updatedAt": now_iso if play_status != "stale" else sources.get("play", {}).get("updatedAt", ""),
            "status": play_status,
        }

    payload = {
        "generatedAt": now_iso,
        "rate": round(1 / rates["USD"], 4),
        "rateAsOf": rate_asof,
        "rates": rates,
        "sources": sources,
        "products": products_out,
    }

    if args.dry_run:
        print(json.dumps(payload, ensure_ascii=False)[:400])
        return 0

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    tmp = out_path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(payload, fh, ensure_ascii=False, indent=2)
        fh.write("\n")
    os.replace(tmp, out_path)
    print(f"[done] wrote {out_path} at {now_iso} ({len(products_out)} products)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
