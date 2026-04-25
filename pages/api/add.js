import { createApplianceRecord } from '../../lib/inventory-service';
import { emptyForm } from '../../lib/forms';
import { validateApplianceFormInput } from '../../lib/validation';

// Creates a new appliance record and returns the same success or error messages as the old Express route.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ errors: ['Method not allowed.'], form: emptyForm(), messages: [] });
  }

  const { form, errors } = validateApplianceFormInput(req.body);

  if (errors.length) {
    return res.status(400).json({ errors, form, messages: [] });
  }

  const result = await createApplianceRecord(form);

  if (result.errors) {
    return res.status(result.status || 500).json({ errors: result.errors, form, messages: [] });
  }

  return res.status(result.status || 200).json({ errors: [], form: emptyForm(), messages: result.messages || [] });
}
