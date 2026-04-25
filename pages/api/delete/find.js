import { findJoinedApplianceBySerial } from '../../../lib/inventory-service';
import { validateSerialNumberInput } from '../../../lib/validation';

// Finds the appliance that the user wants to delete and returns its confirmation details.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ appliance: null, errors: ['Method not allowed.'], messages: [], serialNumber: '' });
  }

  const { serialNumber, errors } = validateSerialNumberInput(req.body?.serialNumber);

  if (errors.length) {
    return res.status(400).json({ appliance: null, errors, messages: [], serialNumber });
  }

  try {
    const appliance = await findJoinedApplianceBySerial(serialNumber);

    return res.status(200).json({
      appliance,
      errors: appliance ? [] : ['No matching appliance found!'],
      messages: [],
      serialNumber
    });
  } catch (error) {
    return res.status(500).json({
      appliance: null,
      errors: ['Database error: ' + error.message],
      messages: [],
      serialNumber
    });
  }
}
