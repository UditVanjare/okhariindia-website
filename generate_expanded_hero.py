import math
from PIL import Image, ImageFilter, ImageEnhance

def make_gradient_mask(width, height, direction='ltr'):
    """Generate linear 8-bit alpha mask."""
    mask = Image.new('L', (width, height))
    for x in range(width):
        factor = x / max(1, width - 1)
        if direction == 'rtl':
            val = int((1.0 - factor) * 255)
        else: # 'ltr'
            val = int(factor * 255)
        for y in range(height):
            mask.putpixel((x, y), val)
    return mask

def main():
    src_path = "client/public/images/hero-banner.jpg"
    orig = Image.open(src_path).convert("RGB")
    ow, oh = orig.size
    print(f"Original size: {ow}x{oh}")

    # Scale the original so the products and typography are sharp and large
    # Target height for original content: 600px
    scale = 600.0 / oh
    scaled_w = int(ow * scale)
    scaled_h = 600
    core = orig.resize((scaled_w, scaled_h), Image.Resampling.LANCZOS)
    print(f"Scaled core: {scaled_w}x{scaled_h}")

    # Total panoramic canvas:
    # Width: 3200px, Height: 680px
    # Ratio: 3200 / 680 = 4.71:1 (ideal widescreen panoramic)
    canvas_w = 3200
    canvas_h = 680
    bg_color = (17, 34, 24) # #112218
    canvas = Image.new("RGB", (canvas_w, canvas_h), bg_color)

    core_x = (canvas_w - scaled_w) // 2  # ~903
    core_y = (canvas_h - scaled_h) // 2  # 40

    # 1. Fill base top and bottom extension for the core area
    # Top sky extension:
    top_strip = core.crop((0, 0, scaled_w, 20)).resize((scaled_w, core_y), Image.Resampling.LANCZOS)
    canvas.paste(top_strip, (core_x, 0))
    # Bottom wood extension:
    bot_strip = core.crop((0, scaled_h - 20, scaled_w, scaled_h)).resize((scaled_w, canvas_h - (core_y + scaled_h)), Image.Resampling.LANCZOS)
    canvas.paste(bot_strip, (core_x, core_y + scaled_h))

    # 2. Paste scaled core artwork
    canvas.paste(core, (core_x, core_y))

    # 3. Left Extension (from 0 to core_x)
    # The left side of core (x=0..380 in core) has tea hills, morning sun, foliage.
    left_src = core.crop((0, 0, 360, scaled_h))
    left_flipped = left_src.transpose(Image.FLIP_LEFT_RIGHT)
    
    # We build a continuous landscape for x from 0 to core_x + 60
    left_band = Image.new("RGB", (core_x + 60, canvas_h), bg_color)
    
    # Place flipped slice adjacent to core
    # left_flipped width = 360.
    pos_x1 = core_x + 60 - 360
    left_band.paste(left_flipped, (pos_x1, core_y))
    # Top and bottom for this slice
    t1 = left_flipped.crop((0, 0, 360, 20)).resize((360, core_y), Image.Resampling.LANCZOS)
    left_band.paste(t1, (pos_x1, 0))
    b1 = left_flipped.crop((0, scaled_h - 20, 360, scaled_h)).resize((360, canvas_h - (core_y + scaled_h)), Image.Resampling.LANCZOS)
    left_band.paste(b1, (pos_x1, core_y + scaled_h))

    # Next slice further left (original orientation)
    pos_x2 = pos_x1 - 360
    left_band.paste(left_src, (pos_x2, core_y))
    t2 = left_src.crop((0, 0, 360, 20)).resize((360, core_y), Image.Resampling.LANCZOS)
    left_band.paste(t2, (pos_x2, 0))
    b2 = left_src.crop((0, scaled_h - 20, 360, scaled_h)).resize((360, canvas_h - (core_y + scaled_h)), Image.Resampling.LANCZOS)
    left_band.paste(b2, (pos_x2, core_y + scaled_h))

    # Far left edge slice
    pos_x3 = 0
    w3 = max(10, pos_x2)
    s3 = left_flipped.crop((360 - w3, 0, 360, scaled_h))
    left_band.paste(s3, (0, core_y))
    t3 = s3.crop((0, 0, w3, 20)).resize((w3, core_y), Image.Resampling.LANCZOS)
    left_band.paste(t3, (0, 0))
    b3 = s3.crop((0, scaled_h - 20, w3, scaled_h)).resize((w3, canvas_h - (core_y + scaled_h)), Image.Resampling.LANCZOS)
    left_band.paste(b3, (0, core_y + scaled_h))

    # Soft fade at the far left into #112218
    fade_left = Image.new("RGB", (250, canvas_h), bg_color)
    fade_mask_left = make_gradient_mask(250, canvas_h, direction='rtl')
    strip_left = left_band.crop((0, 0, 250, canvas_h))
    blended_strip_left = Image.composite(fade_left, strip_left, fade_mask_left)
    left_band.paste(blended_strip_left, (0, 0))

    # Composite left_band onto canvas with seam feathering
    seam_w = 90
    seam_mask_left = make_gradient_mask(seam_w, canvas_h, direction='rtl')
    # Area around core_x: from core_x - seam_w//2 to core_x + seam_w//2
    # Paste left band up to core_x - seam_w//2
    canvas.paste(left_band.crop((0, 0, core_x - seam_w//2, canvas_h)), (0, 0))
    
    # Blend seam
    overlap_left_band = left_band.crop((core_x - seam_w//2, 0, core_x + seam_w//2, canvas_h))
    overlap_canvas = canvas.crop((core_x - seam_w//2, 0, core_x + seam_w//2, canvas_h))
    blended_seam = Image.composite(overlap_left_band, overlap_canvas, seam_mask_left)
    canvas.paste(blended_seam, (core_x - seam_w//2, 0))

    # 4. Right Extension (from core_x + scaled_w to canvas_w)
    right_start_x = core_x + scaled_w
    right_w = canvas_w - right_start_x
    print(f"Right extension width: {right_w}")

    # Right scenery slice from core (x=scaled_w - 320 .. scaled_w)
    right_src = core.crop((scaled_w - 320, 0, scaled_w, scaled_h))
    right_flipped = right_src.transpose(Image.FLIP_LEFT_RIGHT)

    right_band = Image.new("RGB", (right_w + 60, canvas_h), bg_color)
    # First slice adjacent to core (flipped)
    pos_r1 = 0
    right_band.paste(right_flipped, (pos_r1, core_y))
    tr1 = right_flipped.crop((0, 0, 320, 20)).resize((320, core_y), Image.Resampling.LANCZOS)
    right_band.paste(tr1, (pos_r1, 0))
    br1 = right_flipped.crop((0, scaled_h - 20, 320, scaled_h)).resize((320, canvas_h - (core_y + scaled_h)), Image.Resampling.LANCZOS)
    right_band.paste(br1, (pos_r1, core_y + scaled_h))

    # Second slice
    pos_r2 = pos_r1 + 320
    right_band.paste(right_src, (pos_r2, core_y))
    tr2 = right_src.crop((0, 0, 320, 20)).resize((320, core_y), Image.Resampling.LANCZOS)
    right_band.paste(tr2, (pos_r2, 0))
    br2 = right_src.crop((0, scaled_h - 20, 320, scaled_h)).resize((320, canvas_h - (core_y + scaled_h)), Image.Resampling.LANCZOS)
    right_band.paste(br2, (pos_r2, core_y + scaled_h))

    # Third slice to end
    pos_r3 = pos_r2 + 320
    rem_w = right_band.width - pos_r3
    if rem_w > 0:
        s_rem = right_flipped.crop((0, 0, min(320, rem_w), scaled_h)).resize((rem_w, scaled_h), Image.Resampling.LANCZOS)
        right_band.paste(s_rem, (pos_r3, core_y))
        tr3 = s_rem.crop((0, 0, rem_w, 20)).resize((rem_w, core_y), Image.Resampling.LANCZOS)
        right_band.paste(tr3, (pos_r3, 0))
        br3 = s_rem.crop((0, scaled_h - 20, rem_w, scaled_h)).resize((rem_w, canvas_h - (core_y + scaled_h)), Image.Resampling.LANCZOS)
        right_band.paste(br3, (pos_r3, core_y + scaled_h))

    # Far right fade into #112218
    fade_right = Image.new("RGB", (250, canvas_h), bg_color)
    fade_mask_right = make_gradient_mask(250, canvas_h, direction='ltr')
    strip_right = right_band.crop((right_band.width - 250, 0, right_band.width, canvas_h))
    blended_strip_right = Image.composite(fade_right, strip_right, fade_mask_right)
    right_band.paste(blended_strip_right, (right_band.width - 250, 0))

    # Composite right_band onto canvas with seam feathering
    seam_mask_right = make_gradient_mask(seam_w, canvas_h, direction='ltr')
    canvas.paste(right_band.crop((seam_w//2, 0, right_band.width, canvas_h)), (right_start_x + seam_w//2, 0))

    overlap_right_band = right_band.crop((0, 0, seam_w, canvas_h))
    overlap_canvas_r = canvas.crop((right_start_x - seam_w//2, 0, right_start_x + seam_w//2, canvas_h))
    blended_seam_r = Image.composite(overlap_right_band, overlap_canvas_r, seam_mask_right)
    canvas.paste(blended_seam_r, (right_start_x - seam_w//2, 0))

    # 5. Top and bottom subtle edge vignette so it melts into background on any device
    vignette_h = 30
    vig_top = Image.new("RGB", (canvas_w, vignette_h), bg_color)
    vig_mask_top = Image.new('L', (canvas_w, vignette_h))
    for y in range(vignette_h):
        val = int((1.0 - y / vignette_h) * 180)
        for x in range(canvas_w):
            vig_mask_top.putpixel((x, y), val)
    c_top = canvas.crop((0, 0, canvas_w, vignette_h))
    canvas.paste(Image.composite(vig_top, c_top, vig_mask_top), (0, 0))

    vig_bot = Image.new("RGB", (canvas_w, vignette_h), bg_color)
    vig_mask_bot = Image.new('L', (canvas_w, vignette_h))
    for y in range(vignette_h):
        val = int((y / vignette_h) * 180)
        for x in range(canvas_w):
            vig_mask_bot.putpixel((x, y), val)
    c_bot = canvas.crop((0, canvas_h - vignette_h, canvas_w, canvas_h))
    canvas.paste(Image.composite(vig_bot, c_bot, vig_mask_bot), (0, canvas_h - vignette_h))

    # 6. Ultra-Crisp Quality Post-Processing:
    # UnsharpMask for high-end product typography and spice details
    print("Applying detail enhancements and unsharp masking...")
    canvas = canvas.filter(ImageFilter.UnsharpMask(radius=1.8, percent=145, threshold=2))
    canvas = ImageEnhance.Contrast(canvas).enhance(1.05)
    canvas = ImageEnhance.Color(canvas).enhance(1.03)
    canvas = ImageEnhance.Sharpness(canvas).enhance(1.18)

    # 7. Save at Ultra-High Quality JPEG (4:4:4 subsampling, quality 95)
    out_path = "client/public/images/hero-banner.jpg"
    canvas.save(out_path, format="JPEG", quality=95, subsampling=0, optimize=True)
    canvas.save("client/public/images/hero-desktop-tv.jpg", format="JPEG", quality=95, subsampling=0, optimize=True)
    
    print(f"Successfully generated expanded & upscaled hero banner: {canvas_w}x{canvas_h}")
    print(f"Output saved to: {out_path}")

if __name__ == '__main__':
    main()
