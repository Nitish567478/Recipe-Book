export default function IngredientList({ ingredients }) {
  return (
    <ul>
      {ingredients?.map((ing, i) => (
        <li key={i}>
          {ing.quantity} {ing.unit} {ing.item}
        </li>
      ))}
    </ul>
  );
}