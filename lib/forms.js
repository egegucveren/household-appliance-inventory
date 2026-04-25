import { applianceTypes } from './constants';

// Returns a blank appliance form object used for add and update screens.
export function emptyForm() {
  return {
    firstName: '',
    lastName: '',
    address: '',
    mobile: '',
    email: '',
    eircode: '',
    applianceType: applianceTypes[0],
    brand: '',
    modelNumber: '',
    serialNumber: '',
    purchaseDate: '',
    warrantyExpirationDate: '',
    costOfAppliance: ''
  };
}

// Trims incoming text values so validation and database writes stay consistent.
export function normaliseText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Normalises appliance form input into the exact shape expected by the UI and API routes.
export function normaliseApplianceFormInput(input = {}) {
  const form = emptyForm();

  return {
    ...form,
    firstName: normaliseText(input.firstName),
    lastName: normaliseText(input.lastName),
    address: normaliseText(input.address),
    mobile: normaliseText(input.mobile),
    email: normaliseText(input.email).toLowerCase(),
    eircode: normaliseText(input.eircode),
    applianceType: input.applianceType || form.applianceType,
    brand: normaliseText(input.brand),
    modelNumber: normaliseText(input.modelNumber),
    serialNumber: normaliseText(input.serialNumber),
    purchaseDate: normaliseText(input.purchaseDate),
    warrantyExpirationDate: normaliseText(input.warrantyExpirationDate),
    costOfAppliance: input.costOfAppliance === undefined || input.costOfAppliance === null
      ? ''
      : String(input.costOfAppliance).trim()
  };
}

// Converts a database date value into the YYYY-MM-DD format expected by date inputs.
export function toDateInput(value) {
  if (!value) {
    return '';
  }

  return new Date(value).toISOString().slice(0, 10);
}

// Maps a joined appliance row from MySQL back into the editable form shape.
export function mapRowToForm(row) {
  return {
    firstName: row.FirstName,
    lastName: row.LastName,
    address: row.Address,
    mobile: row.Mobile,
    email: row.Email,
    eircode: row.Eircode,
    applianceType: row.ApplianceType,
    brand: row.Brand,
    modelNumber: row.ModelNumber,
    serialNumber: row.SerialNumber,
    purchaseDate: toDateInput(row.PurchaseDate),
    warrantyExpirationDate: toDateInput(row.WarrantyExpirationDate),
    costOfAppliance: String(row.CostOfAppliance)
  };
}
