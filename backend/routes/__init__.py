from flask import Blueprint

beads_bp = Blueprint('beads', __name__, url_prefix='/api/beads')
photos_bp = Blueprint('photos', __name__, url_prefix='/api/photos')

from . import beads, photos
