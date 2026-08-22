from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Item
from app.schemas.items import ItemListResponse

router = APIRouter(prefix="/api/v1", tags=["items"])


@router.get("/items", response_model=ItemListResponse)
def list_items(db: Session = Depends(get_db)):
    items = db.query(Item).order_by(Item.created_at.desc()).all()
    return ItemListResponse(items=items)
