from datetime import datetime
from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import Base
from app.models.user import new_uuid, utcnow


class TrustCheckAnalysis(Base):
    __tablename__ = "trustcheck_analyses"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    analysis_type: Mapped[str] = mapped_column(String(30), nullable=False, index=True)
    language: Mapped[str] = mapped_column(String(10), nullable=False, default="en")
    input_preview: Mapped[str] = mapped_column(String(500), nullable=False)
    risk_level: Mapped[str] = mapped_column(String(30), nullable=False, index=True)
    risk_category: Mapped[str] = mapped_column(String(80), nullable=False)
    risk_score: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    headline: Mapped[str] = mapped_column(String(200), nullable=False)
    simple_explanation: Mapped[str] = mapped_column(Text, nullable=False)
    recommended_actions_json: Mapped[str] = mapped_column(Text, nullable=False)
    extracted_data_json: Mapped[str | None] = mapped_column(Text, nullable=True)
    ai_provider: Mapped[str] = mapped_column(String(50), nullable=False, default="vishwaas-rule-nlp")
    ai_limitation_note: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow, index=True)

    indicators: Mapped[list["AnalysisIndicator"]] = relationship(
        back_populates="analysis", cascade="all, delete-orphan"
    )
    uploads: Mapped[list["UploadedFileMetadata"]] = relationship(
        back_populates="analysis", cascade="all, delete-orphan"
    )


class AnalysisIndicator(Base):
    __tablename__ = "analysis_indicators"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    analysis_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("trustcheck_analyses.id", ondelete="CASCADE"), nullable=False, index=True
    )
    code: Mapped[str] = mapped_column(String(60), nullable=False)
    title: Mapped[str] = mapped_column(String(150), nullable=False)
    severity: Mapped[str] = mapped_column(String(20), nullable=False)
    explanation: Mapped[str] = mapped_column(Text, nullable=False)
    evidence_excerpt: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)

    analysis: Mapped["TrustCheckAnalysis"] = relationship(back_populates="indicators")


class UploadedFileMetadata(Base):
    __tablename__ = "uploaded_files_metadata"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    analysis_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("trustcheck_analyses.id", ondelete="SET NULL"), nullable=True, index=True
    )
    file_kind: Mapped[str] = mapped_column(String(30), nullable=False)
    sanitized_filename: Mapped[str] = mapped_column(String(160), nullable=False)
    mime_type: Mapped[str] = mapped_column(String(80), nullable=False)
    size_bytes: Mapped[int] = mapped_column(Integer, nullable=False)
    sha256_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    retained_on_disk: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)

    analysis: Mapped["TrustCheckAnalysis | None"] = relationship(back_populates="uploads")
