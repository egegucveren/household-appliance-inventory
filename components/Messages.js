// Renders success and error messages in the same layout used by the original app.
export default function Messages({ messages = [], errors = [] }) {
  return (
    <>
      {messages.length > 0 && (
        <div className="notice success">
          {messages.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}
      {errors.length > 0 && (
        <div className="notice error">
          {errors.map((error) => (
            <p key={error}>{error}</p>
          ))}
        </div>
      )}
    </>
  );
}
