from sqlalchemy import Column, Integer, String, JSON
from app.config.database import Base

class Recipe(Base):
    __tablename__ = "recipes"

    id = Column(Integer, primary_key=True, index=True)
    url = Column(String, unique=True, index=True)
    title = Column(String)
    cuisine = Column(String)
    difficulty = Column(String)
    data = Column(JSON)