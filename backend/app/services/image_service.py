import os
import uuid
import cloudinary
import cloudinary.uploader
from app.config import settings

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "uploads")


def _cloudinary_configured() -> bool:
    return bool(
        settings.CLOUDINARY_CLOUD_NAME
        and settings.CLOUDINARY_API_KEY
        and settings.CLOUDINARY_API_SECRET
    )


def configure_cloudinary():
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )


async def upload_checkin_image(image_bytes: bytes, user_id: str, date_str: str) -> dict:
    """Upload image to Cloudinary, or fall back to local disk storage."""

    if _cloudinary_configured():
        configure_cloudinary()
        public_id = f"gymstreak/checkins/{user_id}/{date_str}"
        result = cloudinary.uploader.upload(
            image_bytes,
            public_id=public_id,
            overwrite=True,
            resource_type="image",
            transformation=[
                {"width": 1080, "height": 1080, "crop": "limit", "quality": "auto:good"},
            ],
            eager=[
                {"width": 300, "height": 300, "crop": "fill", "quality": "auto:eco"},
            ],
            eager_async=False,
        )
        image_url = result.get("secure_url", "")
        thumbnail_url = result["eager"][0].get("secure_url", "") if result.get("eager") else ""
        return {"image_url": image_url, "thumbnail_url": thumbnail_url}

    # --- Local fallback ---
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    filename = f"{user_id}_{date_str}_{uuid.uuid4().hex[:8]}.jpg"
    filepath = os.path.join(UPLOAD_DIR, filename)
    with open(filepath, "wb") as f:
        f.write(image_bytes)

    base_url = f"{settings.FRONTEND_URL.replace(':5173', ':8000')}/uploads/{filename}"
    return {"image_url": base_url, "thumbnail_url": base_url}
