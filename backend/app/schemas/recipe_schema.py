from pydantic import BaseModel
from typing import List, Dict, Any

class URLRequest(BaseModel):
    url: str

class RecipeResponse(BaseModel):
    id: int
    url: str
    title: str
    cuisine: str
    difficulty: str
    data: Dict[str, Any]