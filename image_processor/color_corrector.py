import cv2
import numpy as np

TILE_SIZE = 1024


def _build_lut(ratio):
    lut = np.arange(256, dtype=np.float32) * ratio
    lut = np.clip(lut, 0, 255).astype(np.uint8)
    return lut


def _correct_channel(channel, lut):
    return cv2.LUT(channel, lut)


def correct_color(image, avg_rgb):
    if image is None or avg_rgb is None:
        return image

    r, g, b = avg_rgb

    if r == 0 and g == 0 and b == 0:
        return image

    r_ratio = 128.0 / r if r > 0 else 1.0
    g_ratio = 128.0 / g if g > 0 else 1.0
    b_ratio = 128.0 / b if b > 0 else 1.0

    b_lut = _build_lut(b_ratio)
    g_lut = _build_lut(g_ratio)
    r_lut = _build_lut(r_ratio)

    b_ch, g_ch, r_ch = cv2.split(image)

    b_ch = _correct_channel(b_ch, b_lut)
    g_ch = _correct_channel(g_ch, g_lut)
    r_ch = _correct_channel(r_ch, r_lut)

    corrected = cv2.merge([b_ch, g_ch, r_ch])

    return corrected


def correct_color_tiled(image, avg_rgb, tile_size=TILE_SIZE):
    if image is None or avg_rgb is None:
        return image

    r, g, b = avg_rgb

    if r == 0 and g == 0 and b == 0:
        return image

    r_ratio = 128.0 / r if r > 0 else 1.0
    g_ratio = 128.0 / g if g > 0 else 1.0
    b_ratio = 128.0 / b if b > 0 else 1.0

    b_lut = _build_lut(b_ratio)
    g_lut = _build_lut(g_ratio)
    r_lut = _build_lut(r_ratio)

    h, w = image.shape[:2]
    corrected = np.empty_like(image)

    for y in range(0, h, tile_size):
        for x in range(0, w, tile_size):
            y_end = min(y + tile_size, h)
            x_end = min(x + tile_size, w)
            tile = image[y:y_end, x:x_end]

            b_ch, g_ch, r_ch = cv2.split(tile)
            b_ch = cv2.LUT(b_ch, b_lut)
            g_ch = cv2.LUT(g_ch, g_lut)
            r_ch = cv2.LUT(r_ch, r_lut)

            corrected[y:y_end, x:x_end] = cv2.merge([b_ch, g_ch, r_ch])

    return corrected
