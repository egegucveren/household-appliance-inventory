import { findApplianceFormBySerial } from '../../../lib/inventory-service';
import { validateSerialNumberInput } from '../../../lib/validation';

// Finds the appliance identified by the lookup serial number and returns it in editable form shape.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ errors: ['Method not allowed.'], form: null, messages: [], serialNumber: '' });
  }

  const { serialNumber, errors } = validateSerialNumberInput(req.body?.serialNumber);

  if (errors.length) {
    return res.status(400).json({ errors, form: null, messages: [], serialNumber });
  }

  try {
    const form = await findApplianceFormBySerial(serialNumber);

    if (!form) {
      return res.status(404).json({
        errors: ['No matching appliance found!'],
        form: null,
        messages: [],
        serialNumber
      });
    }

    return res.status(200).json({
      errors: [],
      form,
      messages: [],
      serialNumber
    });
  } catch (error) {
    return res.status(500).json({
      errors: ['Database error: ' + error.message],
      form: null,
      messages: [],
      serialNumber
    });
  }
}
