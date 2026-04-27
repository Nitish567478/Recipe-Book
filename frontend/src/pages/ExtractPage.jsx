import { useState } from "react";
import { extractRecipe } from "../services/api";
import RecipeCard from "../components/RecipeCard";

const examples = [
  "Paste a recipe article URL",
  "Works best with full recipe pages",
  "Saved automatically after extraction",
];

export default function ExtractPage({ onSaved }) {
  const [url, setUrl] = useState("");
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleExtract = async (event) => {
    event?.preventDefault();
    const trimmedUrl = url.trim();

    if (!trimmedUrl) {
      setError("Paste a recipe URL to start.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await extractRecipe(trimmedUrl);
      setRecipe(res.data);
      onSaved?.();
    } catch {
      setError("I could not extract that recipe. Check the URL and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="extract-page" aria-labelledby="extract-title">
      <div className="workspace-hero">
        <div className="hero-copy">
          <p className="eyebrow">Clip and organize</p>
          <h2 id="extract-title">Turn recipe links into a clean cooking card.</h2>
          <p>
            Save ingredients, steps, nutrition estimates, substitutions, and a
            shopping list without digging through long pages.
          </p>
        </div>

        <form className="extract-panel" onSubmit={handleExtract}>
          <label htmlFor="recipe-url">Recipe URL</label>
          <div className="url-row">
            <input
              id="recipe-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/recipe"
              className="input"
              type="url"
            />
            <button disabled={loading} className="btn-extract" type="submit">
              {loading ? "Extracting" : "Extract"}
            </button>
          </div>
          {error && <p className="form-message error">{error}</p>}
          {!error && loading && (
            <p className="form-message">Reading the page and building your recipe card...</p>
          )}
        </form>
        <p>Example: <a href="https://www.3ho.org/library/vegetarian-recipes/stir-fry-with-soy-curls/" target="_blank" rel="noopener noreferrer">https://www.3ho.org/library/vegetarian-recipes/stir-fry-with-soy-curls/</a></p>
      </div>

      <div className="quick-notes" aria-label="Extraction notes">
        {examples.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>

      {recipe ? (
        <div className="extract-result">
          <div className="section-heading">
            <p className="eyebrow">Latest extraction</p>
            <h3>Ready to cook</h3>
          </div>
          <RecipeCard recipe={recipe} featured />
        </div>
      ) : (
        <div className="preview-state" aria-hidden="true">
          <div className="preview-line strong" />
          <div className="preview-grid">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="preview-line" />
          <div className="preview-line short" />
        </div>
      )}
    </section>
  );
}
