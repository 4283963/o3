import cv2
import numpy as np

BEAD_MIN_AREA = 300
BEAD_MAX_AREA = 80000
CIRCULARITY_THRESHOLD = 0.5


def _rgb_to_hue(r, g, b):
    if r == 0 and g == 0 and b == 0:
        return 0
    r, g, b = r / 255.0, g / 255.0, b / 255.0
    mx = max(r, g, b)
    mn = min(r, g, b)
    df = mx - mn
    if mx == mn:
        h = 0
    elif mx == r:
        h = (60 * ((g - b) / df) + 360) % 360
    elif mx == g:
        h = (60 * ((b - r) / df) + 120) % 360
    else:
        h = (60 * ((r - g) / df) + 240) % 360
    return h


def detect_beads(image):
    if image is None:
        return []

    h, w = image.shape[:2]
    max_side = max(h, w)
    if max_side > 2000:
        scale = 2000.0 / max_side
        image = cv2.resize(image, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
        h, w = image.shape[:2]

    hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)

    v_channel = hsv[:, :, 2]
    s_channel = hsv[:, :, 1]

    blurred = cv2.GaussianBlur(v_channel, (5, 5), 0)

    edges = cv2.Canny(blurred, 30, 100)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    edges = cv2.morphologyEx(edges, cv2.MORPH_CLOSE, kernel, iterations=2)
    edges = cv2.dilate(edges, kernel, iterations=1)

    contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    beads = []

    for cnt in contours:
        area = cv2.contourArea(cnt)
        if area < BEAD_MIN_AREA or area > BEAD_MAX_AREA:
            continue

        perimeter = cv2.arcLength(cnt, True)
        if perimeter == 0:
            continue
        circularity = 4 * np.pi * area / (perimeter * perimeter)
        if circularity < CIRCULARITY_THRESHOLD:
            continue

        (x, y), radius = cv2.minEnclosingCircle(cnt)
        center = (int(x), int(y))
        radius = int(radius)

        mask = np.zeros((h, w), dtype=np.uint8)
        cv2.drawContours(mask, [cnt], -1, 255, -1)

        avg_bgr = cv2.mean(image, mask=mask)[:3]
        avg_rgb = (avg_bgr[2], avg_bgr[1], avg_bgr[0])

        mean_s = cv2.mean(s_channel, mask=mask)[0]
        mean_v = cv2.mean(v_channel, mask=mask)[0]

        if mean_s < 10 and mean_v > 200:
            continue

        hue = _rgb_to_hue(avg_rgb[0], avg_rgb[1], avg_rgb[2])

        beads.append({
            'center_x': center[0],
            'center_y': center[1],
            'radius': radius,
            'avg_rgb': [int(round(avg_rgb[0])), int(round(avg_rgb[1])), int(round(avg_rgb[2]))],
            'hue': round(hue, 2),
            'saturation': round(mean_s, 2),
            'brightness': round(mean_v, 2),
            'circularity': round(circularity, 3),
            'area': int(area),
        })

    if len(beads) > 1:
        radius_list = [b['radius'] for b in beads]
        median_radius = np.median(radius_list)
        min_r = median_radius * 0.5
        max_r = median_radius * 1.5
        beads = [b for b in beads if min_r <= b['radius'] <= max_r]

    return beads


def analyze_color_difference(beads, max_outliers=5):
    if not beads or len(beads) < 2:
        return {
            'beads': beads,
            'count': len(beads),
            'hue_std': 0,
            'hue_mean': 0,
            'outliers': [],
        }

    hues = np.array([b['hue'] for b in beads])

    hue_mean = float(np.mean(hues))
    hue_std = float(np.std(hues))

    hue_diffs = np.abs(hues - hue_mean)
    sorted_indices = np.argsort(hue_diffs)[::-1]

    num_outliers = min(max_outliers, len(beads) // 4)
    outliers = []

    for idx in sorted_indices[:num_outliers]:
        if hue_diffs[idx] > max(hue_std * 1.5, 20):
            outliers.append({
                'index': int(idx),
                'hue_deviation': round(float(hue_diffs[idx]), 2),
            })

    return {
        'beads': beads,
        'count': len(beads),
        'hue_std': round(hue_std, 2),
        'hue_mean': round(hue_mean, 2),
        'outliers': outliers,
    }
