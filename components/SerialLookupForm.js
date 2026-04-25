import useLookupValidation from '../hooks/useLookupValidation';

// Renders the serial number lookup form used by the search, update, and delete pages.
export default function SerialLookupForm({
  serialNumber,
  buttonText,
  submitting,
  onChange,
  onSubmit
}) {
  const { formRef, wasValidated, handleBlur, prepareSubmit } = useLookupValidation();

  // Handles the lookup form submit before calling the page-level action.
  async function handleFormSubmit(event) {
    event.preventDefault();

    if (!prepareSubmit()) {
      return;
    }

    await onSubmit();
  }

  return (
    <form
      ref={formRef}
      className={wasValidated ? 'lookup-form was-validated' : 'lookup-form'}
      noValidate
      onSubmit={handleFormSubmit}
    >
      <label>
        Serial number
        <input
          maxLength="60"
          minLength="3"
          name="serialNumber"
          onBlur={handleBlur}
          onChange={(event) => onChange(event.target.value)}
          pattern="[A-Za-z0-9._-]{3,60}"
          required
          title="Use 3-60 letters, numbers, dots, dashes, or underscores."
          type="text"
          value={serialNumber}
        />
        <small>3-60 letters, numbers, dots, dashes, or underscores.</small>
      </label>
      <button disabled={submitting} type="submit">
        {submitting ? 'Working...' : buttonText}
      </button>
    </form>
  );
}
