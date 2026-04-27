from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.config.database import SessionLocal
from app.models.recipe_model import Recipe
from app.services.scraper import generate_nutrition_for_recipe, scrape_recipe
from pydantic import BaseModel
import json

router = APIRouter()

class URLRequest(BaseModel):
    url: str


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/extract")
def extract_recipe(req: URLRequest, db: Session = Depends(get_db)):

    # check existing
    existing = db.query(Recipe).filter(Recipe.url == req.url).first()
    if existing:
        existing.data = generate_nutrition_for_recipe(existing.data or {})
        db.commit()
        db.refresh(existing)
        return existing

    scraped = generate_nutrition_for_recipe(scrape_recipe(req.url))

    recipe = Recipe(
        url=req.url,
        title=scraped.get("title"),
        cuisine=scraped.get("cuisine"),
        difficulty=scraped.get("difficulty"),
        data=scraped
    )

    db.add(recipe)
    db.commit()
    db.refresh(recipe)

    return recipe


@router.get("/recipes")
def get_recipes(db: Session = Depends(get_db)):
    recipes = db.query(Recipe).all()
    changed = False

    for recipe in recipes:
        updated_data = generate_nutrition_for_recipe(recipe.data or {})
        if updated_data != recipe.data:
            recipe.data = updated_data
            changed = True

    if changed:
        db.commit()

    return recipes


@router.delete("/recipes/{id}")
def delete_recipe(id: int, db: Session = Depends(get_db)):
    recipe = db.query(Recipe).filter(Recipe.id == id).first()

    if recipe:
        db.delete(recipe)
        db.commit()
        return {"message": "Deleted"}

    return {"error": "Not found"}
