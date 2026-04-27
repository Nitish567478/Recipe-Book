import { useEffect, useMemo, useState } from "react";
import { getRecipes, deleteRecipe } from "../services/api";
import RecipeCard from "../components/RecipeCard";

const getRecipeData = (recipe) => recipe?.data || recipe || {};

export default function HistoryPage({ refresh }) {
  const [recipes, setRecipes] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRecipes = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await getRecipes();
      setRecipes(res.data || []);
    } catch {
      setError("Saved recipes could not be loaded right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await getRecipes();
        if (!cancelled) setRecipes(res.data || []);
      } catch {
        if (!cancelled) setError("Saved recipes could not be loaded right now.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  const filteredRecipes = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return recipes;

    return recipes.filter((recipe) => {
      const data = getRecipeData(recipe);
      return [data.title, data.cuisine, data.difficulty]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalizedQuery));
    });
  }, [query, recipes]);

  const stats = useMemo(() => {
    const cuisines = new Set();
    let easyCount = 0;

    recipes.forEach((recipe) => {
      const data = getRecipeData(recipe);
      if (data.cuisine) cuisines.add(data.cuisine);
      if (String(data.difficulty || "").toLowerCase() === "easy") easyCount += 1;
    });

    return [
      { label: "Saved", value: recipes.length },
      { label: "Cuisines", value: cuisines.size },
      { label: "Easy", value: easyCount },
    ];
  }, [recipes]);

  const handleDelete = async (id) => {
    if (!id) return;
    await deleteRecipe(id);
    await loadRecipes();
  };

  return (
    <section className="history-page" aria-labelledby="history-title">
      <div className="history-toolbar">
        <div className="section-heading">
          <p className="eyebrow">Saved collection</p>
          <h2 id="history-title">Recipe Library</h2>
        </div>

        <label className="search-box" htmlFor="recipe-search">
          <span aria-hidden="true">Search</span>
          <input
            id="recipe-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Title, cuisine, difficulty"
            type="search"
          />
        </label>
      </div>

      <div className="stat-strip" aria-label="Library summary">
        {stats.map((stat) => (
          <div className="stat" key={stat.label}>
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </div>

      {error && (
        <div className="empty-state danger-state">
          <h3>{error}</h3>
          <button className="btn-primary" onClick={loadRecipes} type="button">
            Try again
          </button>
        </div>
      )}

      {!error && loading && (
        <div className="recipe-grid">
          {[1, 2, 3].map((item) => (
            <div className="recipe-card skeleton-card" key={item}>
              <div className="preview-line strong" />
              <div className="preview-grid">
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
          ))}
        </div>
      )}

      {!error && !loading && recipes.length === 0 && (
        <div className="empty-state">
          <h3>No saved recipes yet</h3>
          <p>Extract a recipe link and it will appear here automatically.</p>
        </div>
      )}

      {!error && !loading && recipes.length > 0 && filteredRecipes.length === 0 && (
        <div className="empty-state">
          <h3>No matches found</h3>
          <p>Try another title, cuisine, or difficulty.</p>
        </div>
      )}

      {!error && !loading && filteredRecipes.length > 0 && (
        <div className="recipe-grid">
          {filteredRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </section>
  );
}
