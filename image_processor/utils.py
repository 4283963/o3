import os
import time
import gc
import cv2
import numpy as np
from .gray_card_detector import detect_gray_card
from .color_corrector import correct_color

MAX_FILE_SIZE_MB = 50
MAX_DIMENSION = 8000
JPEG_QUALITY = 92
PROCESS_TIMEOUT_SEC = 25


def calculate_color_temp(avg_rgb):
    if avg_rgb is None:
        return None

    r, g, b = avg_rgb

    if r == 0 and g == 0 and b == 0:
        return None

    rn = r / 255.0
    gn = g / 255.0
    bn = b / 255.0

    total = rn + gn + bn
    if total <= 0:
        return None

    r_norm = rn / total
    b_norm = bn / total

    if r_norm <= 0 or b_norm <= 0:
        return None

    x = -0.14282 * r_norm + 1.54924 * gn - 0.95641 * b_norm
    y = -0.32466 * r_norm + 1.57837 * gn - 0.73191 * b_norm

    if x <= 0 or y <= 0:
        return None

    denom = 0.1858 - y
    if abs(denom) < 1e-6:
        return None

    n = (x - 0.3320) / denom
    cct = 449.0 * (n ** 3) + 3525.0 * (n ** 2) + 6823.3 * n + 5520.33

    return round(cct, 2)


def _validate_and_load(image_path):
    if not os.path.isfile(image_path):
        return None, False, 'file_not_found'

    file_size_mb = os.path.getsize(image_path) / (1024 * 1024)
    if file_size_mb > MAX_FILE_SIZE_MB:
        return None, False, 'file_too_large'

    try:
        with open(image_path, 'rb') as f:
            img_array = np.frombuffer(f.read(), dtype=np.uint8)
    except (IOError, OSError):
        return None, False, 'cannot_read_file'

    if img_array.size == 0:
        return None, False, 'empty_file'

    image = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
    del img_array

    if image is None:
        return None, False, 'decode_failed'

    h, w = image.shape[:2]
    if h > MAX_DIMENSION or w > MAX_DIMENSION:
        scale = MAX_DIMENSION / float(max(h, w))
        new_w = int(w * scale)
        new_h = int(h * scale)
        image = cv2.resize(image, (new_w, new_h), interpolation=cv2.INTER_AREA)

    return image, True, None


def _save_image(path, image):
    ext = os.path.splitext(path)[1].lower()
    if ext in ('.jpg', '.jpeg'):
        cv2.imwrite(path, image, [cv2.IMWRITE_JPEG_QUALITY, JPEG_QUALITY])
    else:
        cv2.imwrite(path, image)


def process_image(image_path, output_dir):
    start_time = time.time()
    os.makedirs(output_dir, exist_ok=True)

    image, loaded, error_reason = _validate_and_load(image_path)
    if not loaded:
        return image_path, None, {'status': 'failed', 'reason': error_reason}

    try:
        original_path = os.path.join(output_dir, 'original.jpg')
        _save_image(original_path, image)

        gray_card_region, detected, avg_rgb = detect_gray_card(image)
        del gray_card_region

        if not detected:
            return original_path, None, {'status': 'failed', 'reason': 'no_gray_card'}

        corrected_image = correct_color(image, avg_rgb)

        corrected_path = os.path.join(output_dir, 'corrected.jpg')
        _save_image(corrected_path, corrected_image)

        del corrected_image

        color_temp = calculate_color_temp(avg_rgb)

        deviation_info = {
            'status': 'success',
            'gray_card_avg_rgb': tuple(int(round(c)) for c in avg_rgb),
            'color_temp_kelvin': color_temp,
            'r_deviation': round((avg_rgb[0] - 128.0) / 128.0 * 100, 2),
            'g_deviation': round((avg_rgb[1] - 128.0) / 128.0 * 100, 2),
            'b_deviation': round((avg_rgb[2] - 128.0) / 128.0 * 100, 2),
            'elapsed_ms': int((time.time() - start_time) * 1000),
        }

        return original_path, corrected_path, deviation_info

    except MemoryError:
        return original_path if 'original_path' in dir() else image_path, None, {
            'status': 'failed',
            'reason': 'out_of_memory'
        }
    finally:
        if 'image' in dir():
            del image
        gc.collect()
