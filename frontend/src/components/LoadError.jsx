export default function LoadError({ message, onRetry }) {
  return (
    <div className="load-error" role="alert">
      <p>{message}</p>
      <button className="btn btn--secondary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
