import os
import uuid
import sys
import time
import gc
import threading
from flask import request, jsonify, current_app, send_from_directory
from routes import photos_bp
import models

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))

try:
    from image_processor import detect_gray_card, correct_color, calculate_color_temp, detect_beads, analyze_color_difference
    from image_processor.utils import _validate_and_load, _save_image, MAX_FILE_SIZE_MB, MAX_DIMENSION
    import cv2
    import numpy as np
    HAS_IMAGE_PROCESSOR = True
except ImportError:
    HAS_IMAGE_PROCESSOR = False

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'bmp', 'tiff', 'webp'}
PROCESS_TIMEOUT_SEC = 25


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def _run_with_timeout(func, timeout_sec, *args, **kwargs):
    result = [None]
    exception = [None]

    def target():
        try:
            result[0] = func(*args, **kwargs)
        except Exception as e:
            exception[0] = e

    thread = threading.Thread(target=target, daemon=True)
    thread.start()
    thread.join(timeout_sec)

    if thread.is_alive():
        raise TimeoutError(f'Processing timed out after {timeout_sec}s')
    if exception[0] is not None:
        raise exception[0]
    return result[0]


def _process_photo_safe(original_path, corrected_path):
    image, loaded, error_reason = _validate_and_load(original_path)
    if not loaded:
        return {'status': 'failed', 'reason': error_reason}

    try:
        _, detected, avg_rgb = detect_gray_card(image)

        if not detected:
            return {'status': 'no_gray_card'}

        r, g, b = avg_rgb
        dev_r = round((r - 128.0) / 128.0 * 100, 2)
        dev_g = round((g - 128.0) / 128.0 * 100, 2)
        dev_b = round((b - 128.0) / 128.0 * 100, 2)

        color_temp = calculate_color_temp(avg_rgb)

        corrected_image = correct_color(image, avg_rgb)
        _save_image(corrected_path, corrected_image)
        del corrected_image

        return {
            'status': 'success',
            'gray_card_detected': True,
            'dev_r': dev_r,
            'dev_g': dev_g,
            'dev_b': dev_b,
            'color_temp': float(color_temp) if color_temp is not None else None,
        }
    except MemoryError:
        return {'status': 'failed', 'reason': 'out_of_memory'}
    finally:
        if 'image' in dir():
            del image
        gc.collect()


@photos_bp.route('/<int:photo_id>', methods=['GET'])
def get_photo(photo_id):
    photo = models.get_photo(photo_id)
    if photo is None:
        return jsonify({'error': 'Photo not found'}), 404
    return jsonify(photo), 200


@photos_bp.route('/upload/<int:bead_id>', methods=['POST'])
def upload_photo(bead_id):
    bead = models.get_bead(bead_id)
    if bead is None:
        return jsonify({'error': 'Bead not found'}), 404

    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

    if not allowed_file(file.filename):
        return jsonify({'error': 'File type not allowed'}), 400

    upload_folder = current_app.config['UPLOAD_FOLDER']
    original_folder = os.path.join(upload_folder, 'original')
    corrected_folder = os.path.join(upload_folder, 'corrected')
    os.makedirs(original_folder, exist_ok=True)
    os.makedirs(corrected_folder, exist_ok=True)

    ext = file.filename.rsplit('.', 1)[1].lower()
    unique_name = f'{uuid.uuid4().hex}.{ext}'
    original_path = os.path.join(original_folder, unique_name)
    file.save(original_path)

    photo_data = {
        'bead_id': bead_id,
        'original_path': original_path,
        'corrected_path': None,
        'gray_card_detected': False,
        'dev_r': None,
        'dev_g': None,
        'dev_b': None,
        'color_temp': None
    }

    if HAS_IMAGE_PROCESSOR:
        try:
            corrected_filename = f'corrected_{unique_name}'
            corrected_path = os.path.join(corrected_folder, corrected_filename)

            result = _run_with_timeout(
                _process_photo_safe,
                PROCESS_TIMEOUT_SEC,
                original_path,
                corrected_path
            )

            if result['status'] == 'success':
                photo_data['gray_card_detected'] = True
                photo_data['corrected_path'] = corrected_path
                photo_data['dev_r'] = result['dev_r']
                photo_data['dev_g'] = result['dev_g']
                photo_data['dev_b'] = result['dev_b']
                photo_data['color_temp'] = result['color_temp']
            elif result['status'] == 'no_gray_card':
                pass
            else:
                if os.path.exists(corrected_path):
                    try:
                        os.remove(corrected_path)
                    except OSError:
                        pass
        except TimeoutError:
            pass
        except MemoryError:
            pass
        except Exception:
            pass

    photo = models.create_photo(photo_data)
    return jsonify(photo), 201


@photos_bp.route('/<int:photo_id>', methods=['DELETE'])
def delete_photo(photo_id):
    photo = models.get_photo(photo_id)
    if photo is None:
        return jsonify({'error': 'Photo not found'}), 404

    result, deleted = models.delete_photo(photo_id)
    if not deleted:
        return jsonify({'error': 'Failed to delete photo'}), 500

    if result:
        for path_key in ['original_path', 'corrected_path']:
            path = result.get(path_key)
            if path and os.path.exists(path):
                try:
                    os.remove(path)
                except OSError:
                    pass

    return jsonify({'message': 'Photo deleted successfully'}), 200


def _analyze_beads_safe(image_path):
    image, loaded, error_reason = _validate_and_load(image_path)
    if not loaded:
        return {'status': 'failed', 'reason': error_reason}

    try:
        h, w = image.shape[:2]
        scale = 1.0
        max_side = max(h, w)
        if max_side > 2000:
            scale = 2000.0 / max_side

        beads = detect_beads(image)
        result = analyze_color_difference(beads)

        return {
            'status': 'success',
            'count': result['count'],
            'hue_std': result['hue_std'],
            'hue_mean': result['hue_mean'],
            'scale': scale,
            'beads': result['beads'],
            'outliers': result['outliers'],
        }
    except MemoryError:
        return {'status': 'failed', 'reason': 'out_of_memory'}
    finally:
        if 'image' in dir():
            del image
        gc.collect()


@photos_bp.route('/analyze/<int:photo_id>', methods=['POST'])
def analyze_bead_colors(photo_id):
    photo = models.get_photo(photo_id)
    if photo is None:
        return jsonify({'error': 'Photo not found'}), 404

    if not HAS_IMAGE_PROCESSOR:
        return jsonify({'error': 'Image processor not available'}), 500

    image_path = photo.get('corrected_path') or photo.get('original_path')
    if not image_path or not os.path.exists(image_path):
        return jsonify({'error': 'Image file not found'}), 404

    try:
        result = _run_with_timeout(
            _analyze_beads_safe,
            PROCESS_TIMEOUT_SEC,
            image_path
        )

        if result.get('status') == 'success':
            return jsonify(result), 200
        else:
            return jsonify({'error': result.get('reason', 'Analysis failed')}), 500
    except TimeoutError:
        return jsonify({'error': 'Analysis timed out'}), 504
    except Exception as e:
        return jsonify({'error': str(e)}), 500
