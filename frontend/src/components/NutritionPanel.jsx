export default function NutritionPanel({ nutrition }) {
  if (!nutrition) return null;

  return (
    <div className="card">
      <h3>Nutrition</h3>
      <p>Calories: {nutrition.calories}</p>
      <p>Protein: {nutrition.protein}</p>
      <p>Carbs: {nutrition.carbs}</p>
      <p>Fat: {nutrition.fat}</p>
    </div>
  );
}