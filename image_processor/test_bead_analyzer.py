#!/usr/bin/env python3
import sys
import os
import cv2
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))

from image_processor import detect_beads, analyze_color_difference


def create_test_image():
    h, w = 1000, 1500
    image = np.full((h, w, 3), 200, dtype=np.uint8)

    beads = [
        (200, 200, 60, (180, 160, 140)),
        (350, 200, 60, (175, 155, 135)),
        (500, 200, 60, (185, 165, 145)),
        (650, 200, 60, (200, 120, 100)),
        (800, 200, 60, (178, 158, 138)),
        (950, 200, 60, (182, 162, 142)),
        (1100, 200, 60, (176, 156, 136)),
        (1250, 200, 60, (180, 160, 140)),
        (275, 380, 60, (170, 200, 130)),
        (425, 380, 60, (180, 160, 140)),
        (575, 380, 60, (178, 158, 138)),
        (725, 380, 60, (182, 162, 142)),
    ]

    for x, y, r, color in beads:
        cv2.circle(image, (x, y), r, color, -1)
        cv2.circle(image, (x, y), r + 2, (100, 80, 60), 2)

    return image


def test_bead_analysis():
    print("=" * 60)
    print("Bead Detection & Color Analysis Test")
    print("=" * 60)

    image = create_test_image()

    t0 = cv2.getTickCount()
    beads = detect_beads(image)
    t1 = cv2.getTickCount()

    elapsed = (t1 - t0) / cv2.getTickFrequency()
    print(f"\nDetected {len(beads)} beads in {elapsed:.3f}s")

    result = analyze_color_difference(beads)

    print(f"\nHue mean: {result['hue_mean']:.1f}°")
    print(f"Hue std: {result['hue_std']:.1f}°")
    print(f"Outliers: {len(result['outliers'])}")

    for i, outlier in enumerate(result['outliers']):
        bead = result['beads'][outlier['index']]
        print(f"  [{i}] idx={outlier['index']}, dev={outlier['hue_deviation']:.1f}°, hue={bead['hue']:.1f}°")

    print("\n" + "=" * 60)
    print("Test completed!")
    print("=" * 60)


if __name__ == '__main__':
    test_bead_analysis()
