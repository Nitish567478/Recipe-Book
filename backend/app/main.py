from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.recipe_routes import router
from app.config.database import Base, engine

app = FastAPI()

# create tables
Base.metadata.create_all(bind=engine)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# routes
app.include_router(router)