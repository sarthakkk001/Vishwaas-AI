import secrets
from datetime import datetime, timezone
from flask import Blueprint, g, request
from sqlalchemy import desc, or_, select
from app.extensions import get_db
from app.models.analysis import TrustCheckAnalysis
from app.models.family import FamilyInvitation, TrustedContact, VerificationRequest
from app.models.user import User
from app.security import require_auth, sanitize_text
from app.services.activity_service import create_notification, record_activity
from app.utils.responses import error_response, success_response
from app.utils.validators import validate_email

family_bp = Blueprint("family", __name__, url_prefix="/api/v1/family")


def _serialize_contact(tc: TrustedContact, partner_user: User | None) -> dict:
    return {
        "id": tc.id,
        "senior_user_id": tc.senior_user_id,
        "family_user_id": tc.family_user_id,
        "contact_name": tc.contact_name,
        "relationship_label": tc.relationship_label,
        "status": tc.status,
        "consent_share_summary": tc.consent_share_summary,
        "partner_email": partner_user.email if partner_user else None,
        "available_for_verification": (
            partner_user.preferences.available_for_verification
            if partner_user and partner_user.preferences
            else True
        ),
        "created_at": tc.created_at.isoformat() if tc.created_at else None,
    }


def _serialize_verification_request(vr: VerificationRequest, db) -> dict:
    senior = db.get(User, vr.senior_user_id)
    family_user = db.get(User, vr.family_user_id)
    contact = db.get(TrustedContact, vr.trusted_contact_id)
    return {
        "id": vr.id,
        "senior_user_id": vr.senior_user_id,
        "senior_name": senior.full_name if senior else "Senior Member",
        "family_user_id": vr.family_user_id,
        "family_name": family_user.full_name if family_user else (contact.contact_name if contact else "Family Member"),
        "relationship_label": contact.relationship_label if contact else "Trusted Contact",
        "trusted_contact_id": vr.trusted_contact_id,
        "analysis_id": vr.analysis_id,
        "request_title": vr.request_title,
        "shared_summary": vr.shared_summary,
        "consent_confirmed": vr.consent_confirmed,
        "status": vr.status,
        "family_response_type": vr.family_response_type,
        "family_notes": vr.family_notes,
        "created_at": vr.created_at.isoformat() if vr.created_at else None,
        "responded_at": vr.responded_at.isoformat() if vr.responded_at else None,
        "verification_disclaimer": (
            "Family verification supports independent confirmation and does not automatically prove identity."
        ),
    }


@family_bp.get("/contacts")
@require_auth()
def list_contacts():
    db = get_db()
    user = g.current_user
    if user.role == "family":
        rows = db.scalars(
            select(TrustedContact).where(TrustedContact.family_user_id == user.id)
        ).all()
        contacts = [_serialize_contact(tc, db.get(User, tc.senior_user_id)) for tc in rows]
    else:
        rows = db.scalars(
            select(TrustedContact).where(TrustedContact.senior_user_id == user.id)
        ).all()
        contacts = [_serialize_contact(tc, db.get(User, tc.family_user_id)) for tc in rows]
    return success_response({"contacts": contacts})


@family_bp.patch("/contacts/<contact_id>/consent")
@require_auth(roles=["senior", "admin"])
def update_contact_consent(contact_id: str):
    payload = request.get_json(silent=True) or {}
    db = get_db()
    contact = db.get(TrustedContact, contact_id)
    if not contact:
        return error_response("Trusted contact not found.", 404)
    if contact.senior_user_id != g.current_user.id and g.current_user.role != "admin":
        return error_response("You cannot modify another user's trusted contact.", 403)

    contact.consent_share_summary = bool(payload.get("consent_share_summary", contact.consent_share_summary))
    db.commit()
    return success_response({"contact": _serialize_contact(contact, db.get(User, contact.family_user_id))})


@family_bp.delete("/contacts/<contact_id>")
@require_auth()
def remove_contact(contact_id: str):
    db = get_db()
    contact = db.get(TrustedContact, contact_id)
    if not contact:
        return error_response("Trusted contact not found.", 404)
    if contact.senior_user_id != g.current_user.id and contact.family_user_id != g.current_user.id:
        return error_response("Not authorized to remove this connection.", 403)

    db.delete(contact)
    record_activity(db, g.current_user.id, "family", f"Removed trusted contact {contact.contact_name}")
    db.commit()
    return success_response(message="Trusted contact removed.")


@family_bp.get("/invitations")
@require_auth()
def list_invitations():
    db = get_db()
    user = g.current_user
    if user.role == "family":
        stmt = select(FamilyInvitation).where(
            FamilyInvitation.invitee_email == user.email.lower()
        ).order_by(desc(FamilyInvitation.created_at))
    else:
        stmt = select(FamilyInvitation).where(
            or_(
                FamilyInvitation.senior_user_id == user.id,
                FamilyInvitation.invitee_email == user.email.lower(),
            )
        ).order_by(desc(FamilyInvitation.created_at))

    rows = db.scalars(stmt).all()
    items = []
    for inv in rows:
        senior = db.get(User, inv.senior_user_id)
        items.append(
            {
                "id": inv.id,
                "senior_user_id": inv.senior_user_id,
                "senior_name": senior.full_name if senior else "Senior Member",
                "invitee_name": inv.invitee_name,
                "invitee_email": inv.invitee_email,
                "relationship_label": inv.relationship_label,
                "invitation_code": inv.invitation_code,
                "status": inv.status,
                "created_at": inv.created_at.isoformat() if inv.created_at else None,
                "responded_at": inv.responded_at.isoformat() if inv.responded_at else None,
            }
        )
    return success_response({"invitations": items})


@family_bp.post("/invitations")
@require_auth(roles=["senior", "admin"])
def create_invitation():
    payload = request.get_json(silent=True) or {}
    invitee_name = sanitize_text(payload.get("invitee_name"), max_length=120)
    invitee_email = sanitize_text(payload.get("invitee_email"), max_length=255).lower()
    relationship_label = sanitize_text(payload.get("relationship_label"), max_length=60)

    if len(invitee_name) < 2:
        return error_response("Please enter your family member's name.", 400)
    if not validate_email(invitee_email):
        return error_response("Please enter a valid family member email address.", 400)
    if not relationship_label:
        return error_response("Please specify your relationship (e.g., Daughter, Son, Nephew).", 400)
    if invitee_email == g.current_user.email.lower():
        return error_response("You cannot invite your own email address.", 400)

    db = get_db()
    existing_pending = db.scalar(
        select(FamilyInvitation).where(
            FamilyInvitation.senior_user_id == g.current_user.id,
            FamilyInvitation.invitee_email == invitee_email,
            FamilyInvitation.status == "pending",
        )
    )
    if existing_pending:
        return error_response("A pending invitation has already been sent to this email.", 409)

    invitation = FamilyInvitation(
        senior_user_id=g.current_user.id,
        invitee_name=invitee_name,
        invitee_email=invitee_email,
        relationship_label=relationship_label,
        invitation_code=secrets.token_hex(4).upper(),
        status="pending",
    )
    db.add(invitation)
    db.flush()

    target_user = db.scalar(select(User).where(User.email == invitee_email))
    if target_user:
        create_notification(
            db,
            target_user.id,
            "invitation",
            "New Family Trust Circle Invitation",
            f"{g.current_user.full_name} invited you ({relationship_label}) to join their Family Trust Circle.",
            action_url="/family-dashboard",
        )

    record_activity(db, g.current_user.id, "family", f"Invited {invitee_name} to Family Trust Circle")
    db.commit()

    return success_response(
        {
            "invitation": {
                "id": invitation.id,
                "invitee_name": invitation.invitee_name,
                "invitee_email": invitation.invitee_email,
                "relationship_label": invitation.relationship_label,
                "invitation_code": invitation.invitation_code,
                "status": invitation.status,
                "created_at": invitation.created_at.isoformat() if invitation.created_at else None,
            }
        },
        message="Family invitation created.",
        status_code=201,
    )


@family_bp.post("/invitations/<invitation_id>/respond")
@require_auth()
def respond_invitation(invitation_id: str):
    payload = request.get_json(silent=True) or {}
    decision = sanitize_text(payload.get("decision"), max_length=20).lower()
    if decision not in ("accept", "decline"):
        return error_response("Decision must be 'accept' or 'decline'.", 400)

    db = get_db()
    invitation = db.get(FamilyInvitation, invitation_id)
    if not invitation:
        return error_response("Invitation not found.", 404)
    if invitation.invitee_email.lower() != g.current_user.email.lower():
        return error_response("You are not the recipient of this invitation.", 403)
    if invitation.status != "pending":
        return error_response("This invitation has already been responded to.", 400)

    invitation.status = "accepted" if decision == "accept" else "declined"
    invitation.responded_at = datetime.now(timezone.utc)

    contact = None
    if decision == "accept":
        existing = db.scalar(
            select(TrustedContact).where(
                TrustedContact.senior_user_id == invitation.senior_user_id,
                TrustedContact.family_user_id == g.current_user.id,
            )
        )
        if not existing:
            contact = TrustedContact(
                senior_user_id=invitation.senior_user_id,
                family_user_id=g.current_user.id,
                contact_name=g.current_user.full_name,
                relationship_label=invitation.relationship_label,
                status="active",
                consent_share_summary=True,
            )
            db.add(contact)
        create_notification(
            db,
            invitation.senior_user_id,
            "family",
            "Trusted Contact Accepted",
            f"{g.current_user.full_name} accepted your Family Trust Circle invitation.",
            action_url="/family-circle",
        )

    record_activity(db, g.current_user.id, "family", f"{decision.title()}ed Family Trust Circle invitation")
    db.commit()
    return success_response({"invitation_status": invitation.status}, message=f"Invitation {invitation.status}.")


@family_bp.post("/verification-requests")
@require_auth(roles=["senior", "admin"])
def create_verification_request():
    payload = request.get_json(silent=True) or {}
    trusted_contact_id = sanitize_text(payload.get("trusted_contact_id"), max_length=36)
    analysis_id = sanitize_text(payload.get("analysis_id"), max_length=36) or None
    request_title = sanitize_text(payload.get("request_title"), max_length=200)
    shared_summary = sanitize_text(payload.get("shared_summary"), max_length=2000)
    consent_confirmed = bool(payload.get("consent_confirmed", False))

    if not consent_confirmed:
        return error_response("Please confirm your consent before sharing this request summary.", 400)
    if not trusted_contact_id:
        return error_response("Please select a trusted family contact.", 400)
    if len(shared_summary) < 5:
        return error_response("Please include a brief summary of what you want your family member to check.", 400)

    db = get_db()
    contact = db.get(TrustedContact, trusted_contact_id)
    if not contact or contact.senior_user_id != g.current_user.id or contact.status != "active":
        return error_response("Selected trusted contact is not active for your account.", 404)

    if analysis_id:
        analysis = db.get(TrustCheckAnalysis, analysis_id)
        if not analysis or analysis.user_id != g.current_user.id:
            analysis_id = None

    title = request_title or "Please help verify this suspicious request"
    vr = VerificationRequest(
        senior_user_id=g.current_user.id,
        trusted_contact_id=contact.id,
        family_user_id=contact.family_user_id,
        analysis_id=analysis_id,
        request_title=title,
        shared_summary=shared_summary,
        consent_confirmed=True,
        status="pending",
    )
    db.add(vr)
    db.flush()

    create_notification(
        db,
        contact.family_user_id,
        "verification",
        "Verification Help Requested",
        f"{g.current_user.full_name} asked you to help verify: {title}",
        action_url="/family-dashboard",
    )
    record_activity(
        db,
        g.current_user.id,
        "family_verification",
        f"Requested verification from {contact.contact_name}",
        reference_id=vr.id,
    )
    db.commit()
    db.refresh(vr)

    return success_response(
        {"verification_request": _serialize_verification_request(vr, db)},
        message="Verification request sent to your trusted family contact.",
        status_code=201,
    )


@family_bp.get("/verification-requests")
@require_auth()
def list_verification_requests():
    db = get_db()
    user = g.current_user
    if user.role == "family":
        stmt = select(VerificationRequest).where(VerificationRequest.family_user_id == user.id)
    elif user.role == "admin":
        stmt = select(VerificationRequest)
    else:
        stmt = select(VerificationRequest).where(VerificationRequest.senior_user_id == user.id)

    rows = db.scalars(stmt.order_by(desc(VerificationRequest.created_at)).limit(50)).all()
    return success_response({"verification_requests": [_serialize_verification_request(r, db) for r in rows]})


@family_bp.post("/verification-requests/<request_id>/respond")
@require_auth()
def respond_verification_request(request_id: str):
    payload = request.get_json(silent=True) or {}
    response_type = sanitize_text(payload.get("response_type"), max_length=40)
    family_notes = sanitize_text(payload.get("family_notes"), max_length=1200)

    allowed_responses = {
        "confirmed_independently",
        "cannot_confirm",
        "call_me_directly",
    }
    if response_type not in allowed_responses:
        return error_response(
            "response_type must be confirmed_independently, cannot_confirm, or call_me_directly.",
            400,
        )

    db = get_db()
    vr = db.get(VerificationRequest, request_id)
    if not vr:
        return error_response("Verification request not found.", 404)
    if vr.family_user_id != g.current_user.id:
        return error_response("Only the assigned trusted family member can respond to this request.", 403)

    vr.status = "responded"
    vr.family_response_type = response_type
    vr.family_notes = family_notes or None
    vr.responded_at = datetime.now(timezone.utc)

    readable = {
        "confirmed_independently": "I can independently confirm this",
        "cannot_confirm": "I cannot confirm this",
        "call_me_directly": "Please contact me directly",
    }[response_type]

    create_notification(
        db,
        vr.senior_user_id,
        "verification_reply",
        f"Family Update from {g.current_user.full_name}",
        f"Response: {readable}. {family_notes}".strip(),
        action_url="/family-circle",
    )
    record_activity(
        db,
        g.current_user.id,
        "family_verification",
        f"Responded to verification request: {readable}",
        reference_id=vr.id,
    )
    db.commit()
    db.refresh(vr)

    return success_response(
        {"verification_request": _serialize_verification_request(vr, db)},
        message="Verification response sent.",
    )
