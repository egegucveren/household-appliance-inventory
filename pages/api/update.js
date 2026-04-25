import { updateApplianceRecord } from '../../lib/inventory-service';
import { validateApplianceFormInput } from '../../lib/validation';

// Updates the selected appliance and linked user details.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ errors: ['Method not allowed.'], form: null, messages: [] });
  }

  const { form, errors } = validateApplianceFormInput(req.body);

  if (errors.length) {
    return res.status(400).json({ errors, form, messages: [] });
  }

  const result = await updateApplianceRecord(form);

  if (result.errors) {
    return res.status(result.status || 500).json({ errors: result.errors, form, messages: [] });
  }

  return res.status(result.status || 200).json({ errors: [], form, messages: result.messages || [] });
}
