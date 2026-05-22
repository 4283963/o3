import os
import sys
from flask import Flask, send_from_directory
from flask_cors import CORS

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))

import models
from routes import beads_bp, photos_bp


def create_app():
    app = Flask(__name__)

    CORS(app, resources={r'/api/*': {'origins': '*'}})

    base_dir = os.path.dirname(os.path.abspath(__file__))
    upload_folder = os.path.join(base_dir, '..', 'uploads')
    os.makedirs(upload_folder, exist_ok=True)
    os.makedirs(os.path.join(upload_folder, 'original'), exist_ok=True)
    os.makedirs(os.path.join(upload_folder, 'corrected'), exist_ok=True)

    app.config['UPLOAD_FOLDER'] = upload_folder
    app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024

    models.init_db()

    app.register_blueprint(beads_bp)
    app.register_blueprint(photos_bp)

    @app.route('/uploads/<path:filepath>')
    def serve_upload(filepath):
        return send_from_directory(upload_folder, filepath)

    return app


app = create_app()


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
