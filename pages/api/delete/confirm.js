import { deleteApplianceBySerial } from '../../../lib/inventory-service';
import { validateSerialNumberInput } from '../../../lib/validation';

// Deletes the selected appliance after the user confirms the action.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ appliance: null, errors: ['Method not allowed.'], messages: [], serialNumber: '' });
  }

  const { serialNumber, errors } = validateSerialNumberInput(req.body?.serialNumber);

  if (errors.length) {
    return res.status(400).json({ appliance: null, errors, messages: [], serialNumber });
  }

  try {
    const affectedRows = await deleteApplianceBySerial(serialNumber);

    return res.status(200).json({
      appliance: null,
      errors: affectedRows ? [] : ['No matching appliance found!'],
      messages: affectedRows ? ['Appliance Deleted.'] : [],
      serialNumber: ''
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
