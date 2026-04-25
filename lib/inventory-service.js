import pool from './db';
import { mapRowToForm } from './forms';

// Finds a single appliance row joined with its linked user by serial number.
export async function findJoinedApplianceBySerial(serialNumber) {
  const [rows] = await pool.execute(
    `SELECT a.*, u.*
     FROM Appliance a
     JOIN \`User\` u ON a.UserID = u.UserID
     WHERE a.SerialNumber = ?`,
    [serialNumber]
  );

  return rows[0] || null;
}

// Creates a new appliance and creates the linked user if the email does not already exist.
export async function createApplianceRecord(form) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [existingAppliance] = await connection.execute(
      'SELECT ApplianceID FROM Appliance WHERE SerialNumber = ?',
      [form.serialNumber]
    );

    if (existingAppliance.length) {
      await connection.rollback();
      return {
        errors: ['An appliance with this serial number already exists.'],
        status: 409
      };
    }

    const [users] = await connection.execute(
      'SELECT UserID FROM `User` WHERE Email = ?',
      [form.email]
    );

    let userId = users[0]?.UserID;

    if (!userId) {
      const [userResult] = await connection.execute(
        'INSERT INTO `User` (FirstName, LastName, Address, Mobile, Email, Eircode) VALUES (?, ?, ?, ?, ?, ?)',
        [form.firstName, form.lastName, form.address, form.mobile, form.email, form.eircode]
      );
      userId = userResult.insertId;
    }

    await connection.execute(
      `INSERT INTO Appliance
        (UserID, ApplianceType, Brand, ModelNumber, SerialNumber, PurchaseDate, WarrantyExpirationDate, CostOfAppliance)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        form.applianceType,
        form.brand,
        form.modelNumber,
        form.serialNumber,
        form.purchaseDate,
        form.warrantyExpirationDate,
        form.costOfAppliance
      ]
    );

    await connection.commit();
    return {
      messages: ['New appliance added successfully.'],
      status: 200
    };
  } catch (error) {
    await connection.rollback();
    return {
      errors: ['Database error: ' + error.message],
      status: 500
    };
  } finally {
    connection.release();
  }
}

// Loads an editable form object for the appliance identified by the supplied serial number.
export async function findApplianceFormBySerial(serialNumber) {
  const row = await findJoinedApplianceBySerial(serialNumber);

  if (!row) {
    return null;
  }

  return mapRowToForm(row);
}

// Updates the appliance and linked user records for the supplied serial number.
export async function updateApplianceRecord(form) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      'SELECT ApplianceID, UserID FROM Appliance WHERE SerialNumber = ?',
      [form.serialNumber]
    );

    if (!rows.length) {
      await connection.rollback();
      return {
        errors: ['No matching appliance found!'],
        status: 404
      };
    }

    const userId = rows[0].UserID;

    await connection.execute(
      'UPDATE `User` SET FirstName = ?, LastName = ?, Address = ?, Mobile = ?, Email = ?, Eircode = ? WHERE UserID = ?',
      [form.firstName, form.lastName, form.address, form.mobile, form.email, form.eircode, userId]
    );

    await connection.execute(
      `UPDATE Appliance
       SET ApplianceType = ?, Brand = ?, ModelNumber = ?, PurchaseDate = ?, WarrantyExpirationDate = ?, CostOfAppliance = ?
       WHERE SerialNumber = ?`,
      [
        form.applianceType,
        form.brand,
        form.modelNumber,
        form.purchaseDate,
        form.warrantyExpirationDate,
        form.costOfAppliance,
        form.serialNumber
      ]
    );

    await connection.commit();
    return {
      messages: ['Appliance has been updated.'],
      status: 200
    };
  } catch (error) {
    await connection.rollback();
    return {
      errors: ['Database error: ' + error.message],
      status: 500
    };
  } finally {
    connection.release();
  }
}

// Deletes the appliance identified by the supplied serial number from MySQL.
export async function deleteApplianceBySerial(serialNumber) {
  const [result] = await pool.execute('DELETE FROM Appliance WHERE SerialNumber = ?', [serialNumber]);
  return result.affectedRows;
}
