import os
import time
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from api.auth.loginRouter import router as authenticationRouter
from api.menu.router import router as menuRouter
from api.employee.router import router as employeeRouter
from api.customer.router import router as customerRouter
from api.cart.router import router as cartRouter
from api.table.router import router as tableRouter
from api.order.router import router as orderRouter
from api.payment.router import router as paymentRouter
from api.delivery.router import router as deliveryRouter

# Get environment variables
ENVIRONMENT = os.getenv("ENVIRONMENT", "development")
DEBUG = os.getenv("DEBUG", "True").lower() == "true"
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "*").split(",")

# Create FastAPI app
app = FastAPI(
    title="dineEasy",
    description="""
    ## Restaurant Management API

    This backend powers a restaurant system with features like:
    - Authentication & Role-based access (Admin, Waiter, Chef, Customer)
    - Employee and Customer management
    - Menu browsing and updates
    - Cart operations
    - Order processing with dine-in & online payments
    - Session tracking for tables

    Use the endpoints via Swagger UI or ReDoc for testing and integration.
    """,
    version="1.0.0",
    debug = DEBUG
)

# ✅REQUEST LOGGING MIDDLEWARE
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    
    if ENVIRONMENT == "development":
        print(f"{request.method} {request.url.path} - {response.status_code} - {process_time:.4f}s")
    
    return response

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,  # Use environment variable
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(authenticationRouter)
app.include_router(employeeRouter)
app.include_router(customerRouter)
app.include_router(tableRouter)
app.include_router(menuRouter)
app.include_router(cartRouter)
app.include_router(orderRouter)
app.include_router(paymentRouter)
app.include_router(deliveryRouter)

@app.get("/", tags=["Welcome"])
async def root():
    return {
        "message": "Welcome to dineEasy",
        "environment": ENVIRONMENT,
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health",
        "api_endpoints": {
            "authentication": "/login",
            "employees": "/employee", 
            "customers": "/customer",
            "menu": "/menu",
            "orders": "/order",
            "payments": "/payment"
        }
    }

@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy", "environment": ENVIRONMENT}

# Optional: Add startup/shutdown events
@app.on_event("startup")
async def startup_event():
    print(f"🚀 dineEasy API starting in {ENVIRONMENT} mode")
    
    # Validate critical environment variables
    required_vars = ["DATABASE_URL", "SECRET_KEY"]
    missing_vars = [var for var in required_vars if not os.getenv(var)]
    
    if missing_vars:
        print(f"❌ Missing required environment variables: {missing_vars}")
        raise ValueError(f"Missing required environment variables: {missing_vars}")
    
    print(f"✅ Environment validation passed")

@app.on_event("shutdown")
async def shutdown_event():
    print("👋 dineEasy API shutting down gracefully...")
    
    # Close database connections, cleanup resources
    try:
        from core.database import engine
        await engine.dispose()
        print("✅ Database connections closed")
    except Exception as e:
        print(f"⚠️ Error during shutdown: {e}")

if __name__ == "__main__":
    import uvicorn
    
    HOST = os.getenv("HOST", "0.0.0.0")
    PORT = int(os.getenv("PORT", "8000"))
    
    uvicorn.run(
        "main:app",
        host=HOST,
        port=PORT,
        reload=DEBUG,
        log_level="info" if not DEBUG else "debug"
    )