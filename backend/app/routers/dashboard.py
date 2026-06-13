from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Product, Customer, Order
from ..schemas import DashboardOut, LowStockProduct

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

LOW_STOCK_THRESHOLD = 10


@router.get("/", response_model=DashboardOut)
def get_dashboard(db: Session = Depends(get_db)):
    total_products = db.query(Product).count()
    total_customers = db.query(Customer).count()
    orders = db.query(Order).all()
    total_orders = len(orders)
    total_revenue = sum(o.total for o in orders)

    low_stock_items = (
        db.query(Product)
        .filter(Product.quantity <= LOW_STOCK_THRESHOLD)
        .order_by(Product.quantity)
        .all()
    )
    low_stock = [
        LowStockProduct(id=p.id, name=p.name, sku=p.sku, quantity=p.quantity)
        for p in low_stock_items
    ]

    return DashboardOut(
        total_products=total_products,
        total_customers=total_customers,
        total_orders=total_orders,
        total_revenue=total_revenue,
        low_stock=low_stock,
    )

