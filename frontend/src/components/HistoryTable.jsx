export default function HistoryTable({ recipes = [], onSelect }) {
  return (
    <div className="history-table-wrap">
      <div className="section-heading">
        <p className="eyebrow">Quick view</p>
        <h2>Saved Recipes</h2>
      </div>

      <div className="history-table-scroll">
        <table className="history-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Cuisine</th>
              <th>Difficulty</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {recipes.map((recipe) => {
              const data = recipe.data || recipe;
              return (
                <tr key={recipe.id || data.title}>
                  <td>{data.title || "Untitled recipe"}</td>
                  <td>{data.cuisine || "International"}</td>
                  <td>{data.difficulty || "Medium"}</td>
                  <td>
                    <button className="btn-primary" onClick={() => onSelect?.(recipe)} type="button">
                      Details
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
