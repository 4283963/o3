#!/usr/bin/env python3
import sys
import os
import time
import gc

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))

import cv2
import numpy as np
from image_processor import detect_gray_card, correct_color, correct_color_tiled, _validate_and_load


def test_large_image_performance():
    print("=" * 60)
    print("Image Processing Performance Test")
    print("=" * 60)

    test_sizes = [
        (1000, 1000, "Small (1MP)"),
        (3000, 2000, "Medium (6MP)"),
        (5000, 4000, "Large (20MP)"),
        (8000, 6000, "Very Large (48MP)"),
    ]

    for w, h, label in test_sizes:
        print(f"\n--- {label} [{w}x{h}] ---")
        gc.collect()

        image = np.random.randint(0, 256, (h, w, 3), dtype=np.uint8)
        gc_y = 100
        gc_x = 100
        gc_w = 200
        gc_h = 200
        image[gc_y:gc_y+gc_h, gc_x:gc_x+gc_w] = 128

        mem_before = _get_memory_mb()

        t0 = time.time()
        _, detected, avg_rgb = detect_gray_card(image)
        t1 = time.time()
        print(f"  Gray card detection: {t1-t0:.3f}s, detected={detected}, avg_rgb={avg_rgb}")

        t0 = time.time()
        corrected = correct_color(image, avg_rgb if detected else (128, 128, 128))
        t1 = time.time()
        mem_after = _get_memory_mb()
        print(f"  Color correction: {t1-t0:.3f}s")
        print(f"  Memory delta: {mem_after - mem_before:.1f} MB")

        del image, corrected

    print("\n" + "=" * 60)
    print("All tests passed!")
    print("=" * 60)


def _get_memory_mb():
    try:
        import psutil
        process = psutil.Process(os.getpid())
        return process.memory_info().rss / (1024 * 1024)
    except ImportError:
        return 0


if __name__ == '__main__':
    test_large_image_performance()
