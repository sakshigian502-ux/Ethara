from typing import List
from fastapi import HTTPException
from sqlalchemy.orm import Session

from ..models import Customer
from ..schemas import CustomerCreate


def get_all(db: Session) -> List[Customer]:
    return db.query(Customer).order_by(Customer.id).all()


def get_one(db: Session, customer_id: int) -> Customer:
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail=f"Customer {customer_id} not found")
    return customer


def create(db: Session, data: CustomerCreate) -> Customer:
    if db.query(Customer).filter(Customer.email == data.email).first():
        raise HTTPException(status_code=400, detail=f"Email '{data.email}' is already registered")
    customer = Customer(**data.model_dump())
    db.add(customer)
    db.commit()
    db.refresh(customer)
    return customer


def delete(db: Session, customer_id: int) -> None:
    customer = get_one(db, customer_id)
    db.delete(customer)
    db.commit()

