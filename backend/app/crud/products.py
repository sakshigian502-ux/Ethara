from typing import List
from fastapi import HTTPException
from sqlalchemy.orm import Session

from ..models import Product
from ..schemas import ProductCreate, ProductUpdate


def get_all(db: Session) -> List[Product]:
    return db.query(Product).order_by(Product.id).all()


def get_one(db: Session, product_id: int) -> Product:
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail=f"Product {product_id} not found")
    return product


def create(db: Session, data: ProductCreate) -> Product:
    if db.query(Product).filter(Product.sku == data.sku).first():
        raise HTTPException(status_code=400, detail=f"SKU '{data.sku}' already exists")
    product = Product(**data.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


def update(db: Session, product_id: int, data: ProductUpdate) -> Product:
    product = get_one(db, product_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(product, field, value)
    db.commit()
    db.refresh(product)
    return product


def delete(db: Session, product_id: int) -> None:
    product = get_one(db, product_id)
    db.delete(product)
    db.commit()

