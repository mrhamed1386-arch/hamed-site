#!/usr/bin/env python3
"""تصویر اشتراک‌گذاری (og:image) برای هر صفحه سایت می‌سازد.

هر صفحه یک تصویر ۱۲۰۰×۶۳۰ با عنوان همان صفحه دارد؛ پس در تلگرام، واتساپ و
شبکه‌های اجتماعی، همهٔ صفحه‌ها یک تصویر تکراری ندارند.

ورودی: scripts/og-manifest.json (خروجی node scripts/prerender.mjs)
خروجی: public/images/og/<slug>.png

اجرا:
    python3 -m venv /tmp/ogvenv && /tmp/ogvenv/bin/pip install pillow arabic-reshaper python-bidi
    /tmp/ogvenv/bin/python scripts/make-og.py
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

import arabic_reshaper
from bidi.algorithm import get_display

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, 'public', 'images', 'og')
BRAND_LOGO = os.path.join(ROOT, 'public', 'images', 'icon-512.png')
FONT_BOLD = os.environ.get('OG_FONT_BOLD', '/tmp/fonts/Vazirmatn-Bold.ttf')
FONT_REGULAR = os.environ.get('OG_FONT_REGULAR', '/tmp/fonts/Vazirmatn-Regular.ttf')

W, H = 1200, 630
INK = (232, 236, 244)
MUTED = (165, 175, 194)
ACCENT = (91, 155, 255)
VIOLET = (143, 123, 255)

SECTIONS = {
    '/services': 'خدمات',
    '/work': 'نمونه‌کار',
    '/guide': 'راهنما',
    '/pricing': 'قیمت',
    '/about': 'درباره من',
    '/contact': 'ارتباط',
    '/order': 'ثبت سفارش',
    '/faq': 'سؤال‌ها',
}


def rtl(text: str) -> str:
    """متن فارسی را برای نمایش درست آماده می‌کند (حروف به هم می‌چسبند)."""
    return get_display(arabic_reshaper.reshape(text))


def section_of(path: str) -> str:
    if path == '/':
        return 'سایت، اپلیکیشن، ربات'
    if path in SECTIONS:
        return SECTIONS[path]
    head = '/' + path.strip('/').split('/')[0]
    return SECTIONS.get(head, 'حامد احمدی')


def slug_of(path: str) -> str:
    if path == '/':
        return 'home'
    return path.strip('/').replace('/', '-')


def gradient_background() -> Image.Image:
    """پس‌زمینهٔ سادهٔ سرد با گذار قطری؛ بدون فایل تصویری."""
    small = Image.new('RGB', (60, 32))
    pixels = small.load()
    for y in range(32):
        for x in range(60):
            k = (x / 59) * 0.6 + (1 - y / 31) * 0.4
            pixels[x, y] = (
                int(11 + 11 * k),
                int(14 + 20 * k),
                int(20 + 43 * k),
            )
    return small.resize((W, H), Image.BILINEAR)


def add_glow(img: Image.Image) -> None:
    """یک هالهٔ نرم بنفش در گوشهٔ بالا-راست."""
    glow = Image.new('L', (520, 520), 0)
    draw = ImageDraw.Draw(glow)
    for r in range(260, 0, -4):
        alpha = int(46 * (1 - r / 260) ** 1.6)
        draw.ellipse((260 - r, 260 - r, 260 + r, 260 + r), fill=alpha)
    tint = Image.new('RGB', glow.size, VIOLET)
    img.paste(tint, (W - 470, -140), glow)


def add_grid(img: Image.Image) -> None:
    """خط‌های بسیار کم‌رنگ برای بافت."""
    overlay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    step = 60
    for x in range(0, W, step):
        draw.line((x, 0, x, H), fill=(255, 255, 255, 8), width=1)
    for y in range(0, H, step):
        draw.line((0, y, W, y), fill=(255, 255, 255, 8), width=1)
    img.paste(Image.alpha_composite(img.convert('RGBA'), overlay).convert('RGB'), (0, 0))


def wrap(text: str, font: ImageFont.FreeTypeFont, max_width: int) -> list:
    words = text.split()
    lines, current = [], ''
    for word in words:
        trial = f'{current} {word}'.strip()
        if font.getlength(rtl(trial)) <= max_width or not current:
            current = trial
        else:
            lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def draw_logo(img: Image.Image, x: int, y: int, size: int) -> None:
    try:
        logo = Image.open(BRAND_LOGO).convert('RGBA').resize((size, size), Image.LANCZOS)
    except OSError:
        return
    mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size, size), fill=255)
    img.paste(logo, (x, y), mask)


def build(page: dict) -> str:
    path = page['path']
    title = page['title'].split('|')[0].strip()

    img = gradient_background()
    add_grid(img)
    add_glow(img)

    draw = ImageDraw.Draw(img)
    bold_path = FONT_BOLD if os.path.exists(FONT_BOLD) else None
    regular_path = FONT_REGULAR if os.path.exists(FONT_REGULAR) else None
    if not bold_path or not regular_path:
        raise SystemExit('فونت Vazirmatn پیدا نشد. مسیر OG_FONT_BOLD و OG_FONT_REGULAR را ست کنید.')

    title_font = ImageFont.truetype(bold_path, 60)
    brand_font = ImageFont.truetype(bold_path, 28)
    small_font = ImageFont.truetype(regular_path, 24)

    right = W - 72

    # --- سربرگ: لوگو و نام برند، راست‌چین ---
    draw_logo(img, right - 64, 58, 64)
    brand_x = right - 84
    draw.text((brand_x, 62), rtl('حامد احمدی'), font=brand_font, fill=INK, anchor='ra')
    draw.text((brand_x, 96), rtl('طراحی و توسعه محصولات دیجیتال'), font=small_font, fill=MUTED, anchor='ra')

    # --- خط تزئینی بالا ---
    draw.rounded_rectangle((right - 300, 168, right, 172), radius=2, fill=(255, 255, 255, 30))

    # --- عنوان صفحه، حداکثر سه خط ---
    lines = wrap(title, title_font, 1000)
    if len(lines) > 3:
        lines = lines[:3]
        lines[-1] = lines[-1].rstrip(' …') + '…'
    line_height = 84
    total = len(lines) * line_height
    start_y = 300 - total // 2
    for i, line in enumerate(lines):
        draw.text((right, start_y + i * line_height), rtl(line), font=title_font, fill=INK, anchor='ra')

    # --- نوار رنگی زیر عنوان ---
    bar_y = start_y + total + 26
    draw.rounded_rectangle((right - 120, bar_y, right, bar_y + 8), radius=4, fill=ACCENT)
    draw.rounded_rectangle((right - 200, bar_y, right - 128, bar_y + 8), radius=4, fill=VIOLET)

    # --- پایین: دستهٔ صفحه و آدرس ---
    draw.text((72, H - 76), f'hamed.freebuff.site{path}', font=small_font, fill=MUTED)
    draw.text((right, H - 80), rtl(section_of(path)), font=small_font, fill=ACCENT, anchor='ra')

    os.makedirs(OUT_DIR, exist_ok=True)
    out = os.path.join(OUT_DIR, f'{slug_of(path)}.png')
    img.save(out, 'PNG', optimize=True)
    return out


def main() -> None:
    manifest_path = os.path.join(ROOT, 'scripts', 'og-manifest.json')
    with open(manifest_path, encoding='utf-8') as handle:
        pages = json.load(handle)
    for page in pages:
        print('✓', os.path.relpath(build(page), ROOT))
    print(f'{len(pages)} تصویر ساخته شد.')


if __name__ == '__main__':
    sys.exit(main())
