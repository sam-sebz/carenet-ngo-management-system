from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from auth.models import User
from auth.utils import require_role
from admin.models import NGO
from inventory.models import Inventory
from inventory.schemas import InventoryCreate, InventoryUpdate, InventoryResponse

router = APIRouter(prefix="/inventory", tags=["Inventory Management"])

@router.post("/", response_model=InventoryResponse, status_code=status.HTTP_201_CREATED)
def add_inventory_item(
    item_in: InventoryCreate,
    current_user: User = Depends(require_role(["ngo_staff", "admin"])),
    db: Session = Depends(get_db)
):
    # Verify NGO
    ngo = db.query(NGO).filter(NGO.id == item_in.ngo_id).first()
    if not ngo:
        raise HTTPException(status_code=404, detail="NGO not found")
    
    if current_user.role != "admin" and ngo.created_by_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to manage inventory for this NGO"
        )
    
    allowed_categories = ["food", "books", "clothes", "medical_supplies", "other"]
    if item_in.category not in allowed_categories:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid category. Must be one of: {', '.join(allowed_categories)}"
        )

    db_item = Inventory(
        ngo_id=item_in.ngo_id,
        item_name=item_in.item_name,
        category=item_in.category,
        quantity=item_in.quantity,
        unit=item_in.unit,
        reorder_level=item_in.reorder_level
    )
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item

@router.get("/ngo/{ngo_id}", response_model=List[InventoryResponse])
def list_ngo_inventory(
    ngo_id: str,
    current_user: User = Depends(require_role(["ngo_staff", "admin"])),
    db: Session = Depends(get_db)
):
    ngo = db.query(NGO).filter(NGO.id == ngo_id).first()
    if not ngo:
        raise HTTPException(status_code=404, detail="NGO not found")
    
    if current_user.role != "admin" and ngo.created_by_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to view inventory for this NGO"
        )
    
    return db.query(Inventory).filter(Inventory.ngo_id == ngo_id).all()

@router.put("/{item_id}", response_model=InventoryResponse)
def update_inventory_item(
    item_id: str,
    update_in: InventoryUpdate,
    current_user: User = Depends(require_role(["ngo_staff", "admin"])),
    db: Session = Depends(get_db)
):
    item = db.query(Inventory).filter(Inventory.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Inventory item not found")

    ngo = db.query(NGO).filter(NGO.id == item.ngo_id).first()
    if current_user.role != "admin" and ngo.created_by_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to update inventory for this NGO"
        )

    for field, value in update_in.model_dump(exclude_unset=True).items():
        setattr(item, field, value)

    db.commit()
    db.refresh(item)
    return item

@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_inventory_item(
    item_id: str,
    current_user: User = Depends(require_role(["ngo_staff", "admin"])),
    db: Session = Depends(get_db)
):
    item = db.query(Inventory).filter(Inventory.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Inventory item not found")

    ngo = db.query(NGO).filter(NGO.id == item.ngo_id).first()
    if current_user.role != "admin" and ngo.created_by_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to delete inventory for this NGO"
        )

    db.delete(item)
    db.commit()
    return {"detail": "Item deleted"}
