from typing import List
from fastapi import HTTPException
from sqlalchemy.orm import Session, joinedload

from ..models import Order, OrderItem, Product, Customer
from ..schemas import OrderCreate


def get_all(db: Session) -> List[Order]:
    return (
        db.query(Order)
        .options(
            joinedload(Order.customer),
            joinedload(Order.items).joinedload(OrderItem.product),
        )
        .order_by(Order.id.desc())
        .all()
    )


def get_one(db: Session, order_id: int) -> Order:
    order = (
        db.query(Order)
        .options(
            joinedload(Order.customer),
            joinedload(Order.items).joinedload(OrderItem.product),
        )
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail=f"Order {order_id} not found")
    return order


def create(db: Session, data: OrderCreate) -> Order:
    # Verify customer
    customer = db.query(Customer).filter(Customer.id == data.customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail=f"Customer {data.customer_id} not found")

    # Validate all products and stock levels before any mutation
    resolved = []
    for item in data.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
        if product.quantity < item.quantity:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Insufficient stock for '{product.name}' "
                    f"(requested: {item.quantity}, available: {product.quantity})"
                ),
            )
        resolved.append((product, item.quantity))

    # Compute total
    total = sum(prod.price * qty for prod, qty in resolved)

    # Persist order
    order = Order(customer_id=data.customer_id, total=total)
    db.add(order)
    db.flush()  # get order.id without committing

    for product, qty in resolved:
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=product.id,
                quantity=qty,
                unit_price=product.price,
            )
        )
        product.quantity -= qty

    db.commit()
    return get_one(db, order.id)


def delete(db: Session, order_id: int) -> None:
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail=f"Order {order_id} not found")
    db.delete(order)
    db.commit()

