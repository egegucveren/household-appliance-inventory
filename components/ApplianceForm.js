import Link from 'next/link';
import Messages from './Messages';
import useValidatedForm from '../hooks/useValidatedForm';

// Renders the shared appliance form used by the add and update pages.
export default function ApplianceForm({
  title,
  mode,
  form,
  applianceTypes,
  messages,
  errors,
  submitting,
  onChange,
  onSubmit
}) {
  const {
    formRef,
    warrantyDateRef,
    wasValidated,
    handleBlur,
    prepareSubmit
  } = useValidatedForm({
    purchaseDate: form.purchaseDate,
    warrantyExpirationDate: form.warrantyExpirationDate
  });

  // Handles a field change and passes the new value back to the parent page.
  function handleFieldChange(event) {
    const { name, value } = event.target;
    onChange(name, value);
  }

  // Validates the form before calling the page-level submit logic.
  async function handleFormSubmit(event) {
    event.preventDefault();

    if (!prepareSubmit()) {
      return;
    }

    await onSubmit();
  }

  return (
    <>
      <section className="page-title">
        <p className="eyebrow">{mode === 'update' ? 'Edit record' : 'New record'}</p>
        <h1>{title}</h1>
        <p>
          {mode === 'update'
            ? 'Update the appliance and owner details connected to this serial number.'
            : 'Add the owner details first, then attach the appliance record.'}
        </p>
      </section>

      <Messages messages={messages} errors={errors} />

      <form
        ref={formRef}
        className={wasValidated ? 'form-grid was-validated' : 'form-grid'}
        onSubmit={handleFormSubmit}
        noValidate
      >
        <fieldset>
          <legend>User details</legend>

          <label>
            First name
            <input
              autoComplete="given-name"
              maxLength="50"
              minLength="2"
              name="firstName"
              onBlur={handleBlur}
              onChange={handleFieldChange}
              pattern="[A-Za-zÀ-ÖØ-öø-ÿĀ-ž][A-Za-zÀ-ÖØ-öø-ÿĀ-ž '\-’]{1,49}"
              required
              title="Use letters, including accented letters, plus spaces, apostrophes, or hyphens."
              type="text"
              value={form.firstName}
            />
            <small>Letters, including accented letters, plus spaces, apostrophes, and hyphens.</small>
          </label>

          <label>
            Last name
            <input
              autoComplete="family-name"
              maxLength="50"
              minLength="2"
              name="lastName"
              onBlur={handleBlur}
              onChange={handleFieldChange}
              pattern="[A-Za-zÀ-ÖØ-öø-ÿĀ-ž][A-Za-zÀ-ÖØ-öø-ÿĀ-ž '\-’]{1,49}"
              required
              title="Use letters, including accented letters, plus spaces, apostrophes, or hyphens."
              type="text"
              value={form.lastName}
            />
            <small>Letters, including accented letters, plus spaces, apostrophes, and hyphens.</small>
          </label>

          <label>
            Address
            <input
              autoComplete="street-address"
              maxLength="120"
              minLength="5"
              name="address"
              onBlur={handleBlur}
              onChange={handleFieldChange}
              pattern="[A-Za-zÀ-ÖØ-öø-ÿĀ-ž0-9 ,.'#&()\/-]{5,120}"
              required
              title="Use normal address characters such as letters, numbers, commas, brackets, slashes, hyphens, or #."
              type="text"
              value={form.address}
            />
            <small>5-120 characters using normal address characters. No angle brackets.</small>
          </label>

          <label>
            Mobile
            <input
              autoComplete="tel"
              maxLength="25"
              minLength="7"
              name="mobile"
              onBlur={handleBlur}
              onChange={handleFieldChange}
              pattern="\+?[0-9 ()-]{7,25}"
              required
              title="Use digits with optional spaces, brackets, dashes, and a leading plus sign."
              type="tel"
              value={form.mobile}
            />
            <small>7-20 digits with optional spaces, brackets, dashes, and leading plus.</small>
          </label>

          <label>
            Email
            <input
              autoComplete="email"
              maxLength="120"
              name="email"
              onBlur={handleBlur}
              onChange={handleFieldChange}
              required
              title="Enter a valid email address."
              type="email"
              value={form.email}
            />
            <small>Example: name@example.com</small>
          </label>

          <label>
            Eircode
            <input
              autoComplete="postal-code"
              maxLength="10"
              name="eircode"
              onBlur={handleBlur}
              onChange={handleFieldChange}
              pattern="[A-Za-z0-9]{3}\s?[A-Za-z0-9]{4}"
              required
              title="Use the format A65 F4E2."
              type="text"
              value={form.eircode}
            />
            <small>Format: A65 F4E2</small>
          </label>
        </fieldset>

        <fieldset>
          <legend>Appliance details</legend>

          <label>
            Appliance type
            <select
              name="applianceType"
              onBlur={handleBlur}
              onChange={handleFieldChange}
              required
              value={form.applianceType}
            >
              {applianceTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          <label>
            Brand
            <input
              maxLength="50"
              minLength="2"
              name="brand"
              onBlur={handleBlur}
              onChange={handleFieldChange}
              pattern="[A-Za-z0-9 .&'\-]{2,50}"
              required
              title="Use letters, numbers, spaces, dots, apostrophes, ampersands, or hyphens."
              type="text"
              value={form.brand}
            />
            <small>2-50 characters.</small>
          </label>

          <label>
            Model number
            <input
              maxLength="50"
              minLength="2"
              name="modelNumber"
              onBlur={handleBlur}
              onChange={handleFieldChange}
              pattern="[A-Za-z0-9 ._\/-]{2,50}"
              required
              title="Use letters, numbers, spaces, dots, dashes, underscores, or slashes."
              type="text"
              value={form.modelNumber}
            />
            <small>2-50 characters.</small>
          </label>

          <label>
            Serial number
            <input
              maxLength="60"
              minLength="3"
              name="serialNumber"
              onBlur={handleBlur}
              onChange={handleFieldChange}
              pattern="[A-Za-z0-9._-]{3,60}"
              readOnly={mode === 'update'}
              required
              title="Use 3-60 letters, numbers, dots, dashes, or underscores."
              type="text"
              value={form.serialNumber}
            />
            <small>3-60 letters, numbers, dots, dashes, or underscores.</small>
          </label>

          <label>
            Purchase date
            <input
              name="purchaseDate"
              onBlur={handleBlur}
              onChange={handleFieldChange}
              required
              type="date"
              value={form.purchaseDate}
            />
            <small>Choose the purchase date.</small>
          </label>

          <label>
            Warranty expiration date
            <input
              ref={warrantyDateRef}
              name="warrantyExpirationDate"
              onBlur={handleBlur}
              onChange={handleFieldChange}
              required
              type="date"
              value={form.warrantyExpirationDate}
            />
            <small>Must be later than the purchase date.</small>
          </label>

          <label>
            Cost of appliance
            <input
              max="999999.99"
              min="0.01"
              name="costOfAppliance"
              onBlur={handleBlur}
              onChange={handleFieldChange}
              required
              step="0.01"
              type="number"
              value={form.costOfAppliance}
            />
            <small>Enter a positive amount.</small>
          </label>
        </fieldset>

        <div className="form-actions">
          <button disabled={submitting} type="submit">
            {submitting
              ? mode === 'update'
                ? 'Updating...'
                : 'Adding...'
              : mode === 'update'
                ? 'Update appliance'
                : 'Add appliance'}
          </button>
          <Link className="text-link" href="/">
            Back to homepage
          </Link>
        </div>
      </form>
    </>
  );
}
