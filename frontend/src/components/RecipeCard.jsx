import { useState } from "react";
import Modal from "./Modal";

const nutritionItems = [
  ["calories", "Calories"],
  ["protein", "Protein"],
  ["carbs", "Carbs"],
  ["fat", "Fat"],
];

const asText = (value) => {
  if (value === null || value === undefined || value === "") return "-";
  return value;
};

const ingredientText = (ingredient) => {
  if (typeof ingredient === "string") return ingredient;
  return [ingredient.quantity, ingredient.unit, ingredient.item]
    .filter(Boolean)
    .join(" ");
};

export default function RecipeCard({ recipe, onDelete, featured = false }) {
  const [showModal, setShowModal] = useState(false);
  const data = recipe?.data || recipe || {};
  const nutrition = data.nutrition_estimate || {};
  const title = data.title || "Untitled recipe";
  const ingredientCount = data.ingredients?.length || 0;
  const instructionCount = data.instructions?.length || 0;

  const handleDelete = () => {
    if (!onDelete) return;
    const shouldDelete = window.confirm(`Delete "${title}" from your library?`);
    if (shouldDelete) onDelete(recipe.id);
  };

  return (
    <>
      <article className={featured ? "recipe-card featured-card" : "recipe-card"}>
        <div className="card-header">
          <div>
            <p className="card-kicker">{data.cuisine || "International"}</p>
            <h3 className="card-title">{title}</h3>
          </div>
          <span className="difficulty-pill">{data.difficulty || "Medium"}</span>
        </div>

        <div className="card-meta" aria-label="Recipe summary">
          <span>{ingredientCount} ingredients</span>
          <span>{instructionCount} steps</span>
        </div>

        <div className="nutrition-preview">
          {nutritionItems.map(([key, label]) => (
            <div className="nutri-item" key={key}>
              <span className="nutri-value">{asText(nutrition[key])}</span>
              <span className="nutri-label">{label}</span>
            </div>
          ))}
        </div>

        <div className="card-actions">
          <button className="btn-primary" onClick={() => setShowModal(true)} type="button">
            View details
          </button>
          {onDelete && (
            <button className="btn-danger" onClick={handleDelete} type="button">
              Delete
            </button>
          )}
        </div>
      </article>

      {showModal && (
        <Modal onClose={() => setShowModal(false)}>
          <article className="modal-recipe">
            <div className="modal-heading">
              <p className="eyebrow">{data.cuisine || "International"}</p>
              <h2>{title}</h2>
              <span className="difficulty-pill">{data.difficulty || "Medium"}</span>
            </div>

            <section className="modal-section">
              <h3>Nutrition</h3>
              <div className="nutrition-grid">
                {nutritionItems.map(([key, label]) => (
                  <div className="nutri-box" key={key}>
                    <span className="nutri-box-value">{asText(nutrition[key])}</span>
                    <span className="nutri-box-label">{label}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="modal-section two-column-section">
              <div>
                <h3>Ingredients</h3>
                <ul className="clean-list">
                  {data.ingredients?.length ? (
                    data.ingredients.map((ingredient, index) => (
                      <li key={`${ingredientText(ingredient)}-${index}`}>
                        {ingredientText(ingredient)}
                      </li>
                    ))
                  ) : (
                    <li>No ingredients available</li>
                  )}
                </ul>
              </div>

              <div>
                <h3>Substitutions</h3>
                <ul className="clean-list">
                  {data.substitutions?.length ? (
                    data.substitutions.map((substitution, index) => (
                      <li key={`${substitution}-${index}`}>{substitution}</li>
                    ))
                  ) : (
                    <li>No substitutions listed</li>
                  )}
                </ul>
              </div>
            </section>

            <section className="modal-section">
              <h3>Instructions</h3>
              <ol className="step-list">
                {data.instructions?.length ? (
                  data.instructions.map((step, index) => (
                    <li key={`${step}-${index}`}>{step}</li>
                  ))
                ) : (
                  <li>No instructions available</li>
                )}
              </ol>
            </section>

            <section className="modal-section two-column-section">
              <div>
                <h3>Shopping List</h3>
                {Object.entries(data.shopping_list || {}).length ? (
                  <div className="shopping-groups">
                    {Object.entries(data.shopping_list).map(([category, items]) => (
                      <div className="shopping-group" key={category}>
                        <strong>{category}</strong>
                        <ul className="clean-list compact">
                          {items.map((item, index) => (
                            <li key={`${item}-${index}`}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="muted">No shopping list available</p>
                )}
              </div>

              <div>
                <h3>Related Recipes</h3>
                <ul className="clean-list">
                  {data.related_recipes?.length ? (
                    data.related_recipes.map((related, index) => (
                      <li key={`${related}-${index}`}>{related}</li>
                    ))
                  ) : (
                    <li>No related recipes listed</li>
                  )}
                </ul>
              </div>
            </section>
          </article>
        </Modal>
      )}
    </>
  );
}
