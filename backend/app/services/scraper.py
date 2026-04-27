import json
import re
from copy import deepcopy

import cloudscraper
from bs4 import BeautifulSoup


NUTRITION_BY_100G = {
    "flour": {"calories": 364, "protein": 10, "carbs": 76, "fat": 1},
    "rice": {"calories": 130, "protein": 3, "carbs": 28, "fat": 0},
    "pasta": {"calories": 157, "protein": 6, "carbs": 31, "fat": 1},
    "bread": {"calories": 265, "protein": 9, "carbs": 49, "fat": 3},
    "sugar": {"calories": 387, "protein": 0, "carbs": 100, "fat": 0},
    "honey": {"calories": 304, "protein": 0, "carbs": 82, "fat": 0},
    "butter": {"calories": 717, "protein": 1, "carbs": 0, "fat": 81},
    "oil": {"calories": 884, "protein": 0, "carbs": 0, "fat": 100},
    "olive oil": {"calories": 884, "protein": 0, "carbs": 0, "fat": 100},
    "milk": {"calories": 61, "protein": 3, "carbs": 5, "fat": 3},
    "cream": {"calories": 340, "protein": 2, "carbs": 3, "fat": 36},
    "cheese": {"calories": 402, "protein": 25, "carbs": 1, "fat": 33},
    "egg": {"calories": 143, "protein": 13, "carbs": 1, "fat": 10},
    "chicken": {"calories": 165, "protein": 31, "carbs": 0, "fat": 4},
    "beef": {"calories": 250, "protein": 26, "carbs": 0, "fat": 15},
    "fish": {"calories": 206, "protein": 22, "carbs": 0, "fat": 12},
    "paneer": {"calories": 265, "protein": 18, "carbs": 1, "fat": 21},
    "tofu": {"calories": 76, "protein": 8, "carbs": 2, "fat": 5},
    "potato": {"calories": 77, "protein": 2, "carbs": 17, "fat": 0},
    "tomato": {"calories": 18, "protein": 1, "carbs": 4, "fat": 0},
    "onion": {"calories": 40, "protein": 1, "carbs": 9, "fat": 0},
    "carrot": {"calories": 41, "protein": 1, "carbs": 10, "fat": 0},
    "banana": {"calories": 89, "protein": 1, "carbs": 23, "fat": 0},
    "apple": {"calories": 52, "protein": 0, "carbs": 14, "fat": 0},
    "nuts": {"calories": 607, "protein": 20, "carbs": 21, "fat": 54},
    "almond": {"calories": 579, "protein": 21, "carbs": 22, "fat": 50},
}

UNIT_TO_GRAMS = {
    "g": 1,
    "gram": 1,
    "grams": 1,
    "kg": 1000,
    "ml": 1,
    "l": 1000,
    "cup": 180,
    "cups": 180,
    "tbsp": 14,
    "tablespoon": 14,
    "tablespoons": 14,
    "tsp": 5,
    "teaspoon": 5,
    "teaspoons": 5,
    "oz": 28,
    "ounce": 28,
    "ounces": 28,
    "lb": 454,
    "pound": 454,
    "pounds": 454,
}

NUMBER_WORDS = {
    "one": 1,
    "two": 2,
    "three": 3,
    "four": 4,
    "five": 5,
    "six": 6,
    "seven": 7,
    "eight": 8,
    "nine": 9,
    "ten": 10,
}


def _recipe_type(value):
    if isinstance(value, list):
        return "Recipe" in value
    return value == "Recipe"


def _find_recipe_json_ld(data):
    if isinstance(data, list):
        for item in data:
            recipe = _find_recipe_json_ld(item)
            if recipe:
                return recipe

    if not isinstance(data, dict):
        return None

    if _recipe_type(data.get("@type")):
        return data

    if "@graph" in data:
        return _find_recipe_json_ld(data["@graph"])

    return None


def _parse_quantity(text):
    normalized = text.lower().replace("½", " 1/2").replace("¼", " 1/4").replace("¾", " 3/4")
    match = re.search(r"(\d+(?:\.\d+)?)\s*/\s*(\d+(?:\.\d+)?)", normalized)
    if match:
        return float(match.group(1)) / float(match.group(2))

    match = re.search(r"\d+(?:\.\d+)?", normalized)
    if match:
        return float(match.group(0))

    for word, number in NUMBER_WORDS.items():
        if re.search(rf"\b{word}\b", normalized):
            return number

    return 1


def _estimate_grams(ingredient):
    text = ingredient.lower()
    quantity = _parse_quantity(text)
    unit_match = re.search(
        r"\b(g|gram|grams|kg|ml|l|cup|cups|tbsp|tablespoon|tablespoons|tsp|teaspoon|teaspoons|oz|ounce|ounces|lb|pound|pounds)\b",
        text,
    )

    if unit_match:
        return max(quantity * UNIT_TO_GRAMS[unit_match.group(1)], 1)

    if re.search(r"\b(egg|eggs)\b", text):
        return quantity * 50

    return quantity * 100


def _estimate_nutrition(ingredients):
    totals = {"calories": 0, "protein": 0, "carbs": 0, "fat": 0}
    matched = False

    for ingredient in ingredients:
        text = str(ingredient).lower()
        grams = _estimate_grams(text)

        for key, nutrition in NUTRITION_BY_100G.items():
            if key in text:
                matched = True
                ratio = grams / 100
                for field in totals:
                    totals[field] += nutrition[field] * ratio
                break

    if not matched:
        ingredient_count = max(len(ingredients), 1)
        totals = {
            "calories": ingredient_count * 85,
            "protein": ingredient_count * 3,
            "carbs": ingredient_count * 9,
            "fat": ingredient_count * 3,
        }

    return {
        "calories": f"{round(totals['calories'])} kcal",
        "protein": f"{round(totals['protein'])} g",
        "carbs": f"{round(totals['carbs'])} g",
        "fat": f"{round(totals['fat'])} g",
    }


def _with_generated_nutrition(nutrition, ingredients):
    generated = _estimate_nutrition(ingredients)
    return {
        "calories": nutrition.get("calories") or generated["calories"],
        "protein": nutrition.get("protein") or generated["protein"],
        "carbs": nutrition.get("carbs") or generated["carbs"],
        "fat": nutrition.get("fat") or generated["fat"],
    }


def generate_nutrition_for_recipe(recipe_data):
    recipe_data = deepcopy(recipe_data or {})
    ingredients = []
    for ingredient in recipe_data.get("ingredients", []) or []:
        if isinstance(ingredient, dict):
            ingredients.append(" ".join(str(value) for value in ingredient.values() if value))
        else:
            ingredients.append(str(ingredient))

    nutrition = recipe_data.get("nutrition_estimate", {}) or {}
    generated = _estimate_nutrition(ingredients)
    static_defaults = {
        "calories": "300 kcal",
        "protein": "15 g",
        "carbs": "30 g",
        "fat": "10 g",
    }

    recipe_data["nutrition_estimate"] = {
        field: generated[field]
        if not nutrition.get(field) or nutrition.get(field) == static_defaults[field]
        else nutrition.get(field)
        for field in static_defaults
    }
    return recipe_data


def scrape_recipe(url: str):
    scraper = cloudscraper.create_scraper()
    response = scraper.get(url)

    soup = BeautifulSoup(response.text, "html.parser")

    title = None
    ingredients = []
    instructions = []
    nutrition = {}

    scripts = soup.find_all("script", type="application/ld+json")

    for script in scripts:
        try:
            if not script.string:
                continue

            data = json.loads(script.string.strip())
            recipe_data = _find_recipe_json_ld(data)

            if not recipe_data:
                continue

            title = recipe_data.get("name")
            ingredients = recipe_data.get("recipeIngredient", []) or []

            for step in recipe_data.get("recipeInstructions", []) or []:
                if isinstance(step, dict):
                    text = step.get("text")
                    if text:
                        instructions.append(text)
                elif step:
                    instructions.append(str(step))

            source_nutrition = recipe_data.get("nutrition", {}) or {}
            nutrition = {
                "calories": source_nutrition.get("calories", ""),
                "protein": source_nutrition.get("proteinContent", ""),
                "carbs": source_nutrition.get("carbohydrateContent", ""),
                "fat": source_nutrition.get("fatContent", ""),
            }
            break

        except (json.JSONDecodeError, TypeError, AttributeError):
            continue

    if not title:
        title_tag = soup.find("h1")
        if title_tag:
            title = title_tag.text.strip()

        for tag in soup.select('[data-testid="ingredient-item"]'):
            ingredients.append(tag.text.strip())

        for step in soup.select('[data-testid="instructions-section-item"]'):
            instructions.append(step.text.strip())

    if not title:
        title = "Recipe"

    ingredients = [item for item in ingredients if item]
    instructions = [item for item in instructions if item]

    if not ingredients:
        ingredients = ["No ingredients found"]

    if not instructions:
        instructions = ["No instructions found"]

    result = {
        "title": title,
        "ingredients": [{"item": ingredient} for ingredient in ingredients],
        "instructions": instructions,
        "cuisine": "International",
        "difficulty": "Medium",
        "nutrition_estimate": _with_generated_nutrition(nutrition, ingredients),
        "substitutions": [
            "Use olive oil instead of butter"
        ],
        "shopping_list": {
            "Main": ingredients[:5]
        },
        "related_recipes": [
            f"{title} variation",
            f"Easy {title}"
        ]
    }

    return result
