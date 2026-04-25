import { applianceTypes } from './constants';
import { normaliseApplianceFormInput, normaliseText } from './forms';

const NAME_REGEX = /^[\p{L}][\p{L}'’ -]{1,49}$/u;
const ADDRESS_REGEX = /^[\p{L}0-9 ,.'#&()/-]{5,120}$/u;
const MOBILE_REGEX = /^\+?[0-9 ()-]{7,25}$/;
const EIRCODE_REGEX = /^[A-Za-z0-9]{3}\s?[A-Za-z0-9]{4}$/;
const BRAND_REGEX = /^[A-Za-z0-9 .&'\-]{2,50}$/;
const MODEL_REGEX = /^[A-Za-z0-9 ._/-]{2,50}$/;
const SERIAL_REGEX = /^[A-Za-z0-9._-]{3,60}$/;

// Validates the serial number used in search, update, and delete flows.
export function validateSerialNumberInput(value) {
  const serialNumber = normaliseText(value);
  const errors = [];

  if (!SERIAL_REGEX.test(serialNumber)) {
    errors.push('Serial number must be 3-60 characters and may contain letters, numbers, dots, dashes, or underscores.');
  }

  return { serialNumber, errors };
}

// Validates all appliance and user fields before a record is written to MySQL.
export function validateApplianceFormInput(input) {
  const form = normaliseApplianceFormInput(input);
  const errors = [];

  if (!NAME_REGEX.test(form.firstName)) {
    errors.push('First name must use letters and may include spaces, apostrophes, or hyphens.');
  }

  if (!NAME_REGEX.test(form.lastName)) {
    errors.push('Last name must use letters and may include spaces, apostrophes, or hyphens.');
  }

  if (!ADDRESS_REGEX.test(form.address)) {
    errors.push('Address must be 5-120 characters and use normal address characters.');
  }

  if (!MOBILE_REGEX.test(form.mobile)) {
    errors.push('Mobile may include digits, spaces, brackets, dashes, and an optional leading plus sign.');
  } else {
    const digitCount = form.mobile.replace(/\D/g, '').length;

    if (digitCount < 7 || digitCount > 20) {
      errors.push('Mobile must contain 7-20 digits.');
    }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.push('Please enter a valid email address.');
  }

  if (!EIRCODE_REGEX.test(form.eircode)) {
    errors.push('Eircode must use the format A65 F4E2.');
  }

  if (!applianceTypes.includes(form.applianceType)) {
    errors.push('Please choose a valid appliance type.');
  }

  if (!BRAND_REGEX.test(form.brand)) {
    errors.push('Brand must be 2-50 characters.');
  }

  if (!MODEL_REGEX.test(form.modelNumber)) {
    errors.push('Model number must be 2-50 characters.');
  }

  if (!SERIAL_REGEX.test(form.serialNumber)) {
    errors.push('Serial number must be 3-60 characters and may contain letters, numbers, dots, dashes, or underscores.');
  }

  const purchaseDate = new Date(form.purchaseDate);
  const warrantyDate = new Date(form.warrantyExpirationDate);

  if (Number.isNaN(purchaseDate.getTime())) {
    errors.push('Please enter a valid purchase date.');
  }

  if (Number.isNaN(warrantyDate.getTime())) {
    errors.push('Please enter a valid warranty expiration date.');
  } else if (!Number.isNaN(purchaseDate.getTime()) && warrantyDate <= purchaseDate) {
    errors.push('Warranty expiration date must be after the purchase date.');
  }

  const cost = Number.parseFloat(form.costOfAppliance);

  if (Number.isNaN(cost) || cost < 0.01 || cost > 999999.99) {
    errors.push('Cost must be a positive number.');
  }

  return { form, errors };
}
