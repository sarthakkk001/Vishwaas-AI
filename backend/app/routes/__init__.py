from app.routes.admin import admin_bp
from app.routes.auth import auth_bp
from app.routes.community import community_bp
from app.routes.family import family_bp
from app.routes.health import health_bp
from app.routes.learning import learning_bp
from app.routes.notifications import notifications_bp
from app.routes.trustcheck import trustcheck_bp
from app.routes.users import users_bp
from app.routes.voice import voice_bp


def register_blueprints(app):
    for bp in (
        health_bp,
        auth_bp,
        users_bp,
        trustcheck_bp,
        family_bp,
        voice_bp,
        learning_bp,
        community_bp,
        notifications_bp,
        admin_bp,
    ):
        app.register_blueprint(bp)
