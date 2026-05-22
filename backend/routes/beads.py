from flask import request, jsonify
from routes import beads_bp
import models


@beads_bp.route('', methods=['GET'])
def list_beads():
    beads = models.get_all_beads()
    return jsonify(beads), 200


@beads_bp.route('/<int:bead_id>', methods=['GET'])
def get_bead(bead_id):
    bead = models.get_bead(bead_id)
    if bead is None:
        return jsonify({'error': 'Bead not found'}), 404
    return jsonify(bead), 200


@beads_bp.route('', methods=['POST'])
def create_bead():
    data = request.get_json()
    if not data or 'name' not in data:
        return jsonify({'error': 'Name is required'}), 400
    bead = models.create_bead(data)
    return jsonify(bead), 201


@beads_bp.route('/<int:bead_id>', methods=['PUT'])
def update_bead(bead_id):
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    bead = models.update_bead(bead_id, data)
    if bead is None:
        return jsonify({'error': 'Bead not found'}), 404
    return jsonify(bead), 200


@beads_bp.route('/<int:bead_id>', methods=['DELETE'])
def delete_bead(bead_id):
    deleted = models.delete_bead(bead_id)
    if not deleted:
        return jsonify({'error': 'Bead not found'}), 404
    return jsonify({'message': 'Bead deleted successfully'}), 200


@beads_bp.route('/<int:bead_id>/photos', methods=['GET'])
def list_bead_photos(bead_id):
    bead = models.get_bead(bead_id)
    if bead is None:
        return jsonify({'error': 'Bead not found'}), 404
    photos = models.get_photos_by_bead(bead_id)
    return jsonify(photos), 200
