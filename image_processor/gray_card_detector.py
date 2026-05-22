import cv2
import numpy as np

DETECTION_MAX_SIDE = 1500


def _downscale_for_detection(image):
    h, w = image.shape[:2]
    max_side = max(h, w)
    if max_side <= DETECTION_MAX_SIDE:
        return image, 1.0
    scale = DETECTION_MAX_SIDE / float(max_side)
    new_w = int(w * scale)
    new_h = int(h * scale)
    resized = cv2.resize(image, (new_w, new_h), interpolation=cv2.INTER_AREA)
    return resized, 1.0 / scale


def detect_gray_card(image):
    if image is None:
        return None, False, None

    small_image, scale = _downscale_for_detection(image)

    lab = cv2.cvtColor(small_image, cv2.COLOR_BGR2Lab)
    l_channel = lab[:, :, 0]

    mask = np.zeros_like(l_channel, dtype=np.uint8)
    mask[(l_channel >= 117) & (l_channel <= 127)] = 255

    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (5, 5))
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel)

    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(mask, connectivity=8)

    best_rect = None
    best_area = 0

    for i in range(1, num_labels):
        x, y, w, h, area = stats[i]
        if area < 200:
            continue
        if area > best_area:
            best_area = area
            best_rect = (x, y, w, h)

    if best_rect is None:
        return None, False, None

    x, y, w, h = best_rect

    if scale != 1.0:
        x = int(x * scale)
        y = int(y * scale)
        w = int(w * scale)
        h = int(h * scale)

    h_orig, w_orig = image.shape[:2]
    x = max(0, min(x, w_orig - 1))
    y = max(0, min(y, h_orig - 1))
    w = max(1, min(w, w_orig - x))
    h = max(1, min(h, h_orig - y))

    gray_card_region = image[y:y + h, x:x + w]

    if gray_card_region.size > 0:
        avg_bgr = cv2.mean(gray_card_region)[:3]
    else:
        avg_bgr = (128.0, 128.0, 128.0)

    avg_rgb = (avg_bgr[2], avg_bgr[1], avg_bgr[0])

    return gray_card_region, True, avg_rgb
