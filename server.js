require('dotenv').config();

const express = require('express');
const { body, validationResult } = require('express-validator');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;
const host = process.env.HOST || '127.0.0.1';

const applianceTypes = [
  'Fridge',
  'Freezer',
  'Washing Machine',
  'Dryer',
  'Dishwasher',
  'Oven',
  'Microwave',
  'Kettle',
  'Toaster',
  'Other'
];

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'household_inventory',
  port: Number(process.env.DB_PORT || 3306),
  waitForConnections: true,
  connectionLimit: 10
};

if (process.env.DB_SOCKET_PATH) {
  dbConfig.socketPath = process.env.DB_SOCKET_PATH;
}

const pool = mysql.createPool(dbConfig);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

function emptyForm() {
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

function toDateInput(value) {
  if (!value) return '';
  return new Date(value).toISOString().slice(0, 10);
}

function collectErrors(req) {
  return validationResult(req).array().map((error) => error.msg);
}

const serialValidation = [
  body('serialNumber')
    .trim()
    // Allows common appliance serial characters: letters, numbers, dots, dashes, and underscores.
    .matches(/^[A-Za-z0-9._-]{3,60}$/)
    .withMessage('Serial number must be 3-60 characters and may contain letters, numbers, dots, dashes, or underscores.')
];

const applianceValidation = [
  body('firstName')
    .trim()
    // Allows normal names with spaces, apostrophes, and hyphens.
    .matches(/^[A-Za-z][A-Za-z '\-]{1,49}$/)
    .withMessage('First name must contain only letters, spaces, apostrophes, or hyphens.'),
  body('lastName')
    .trim()
    // Allows normal surnames with spaces, apostrophes, and hyphens.
    .matches(/^[A-Za-z][A-Za-z '\-]{1,49}$/)
    .withMessage('Last name must contain only letters, spaces, apostrophes, or hyphens.'),
  body('address')
    .trim()
    // Allows common address text while rejecting angle brackets used in HTML injection.
    .matches(/^[A-Za-z0-9 ,.'\-\/]{5,120}$/)
    .withMessage('Address must be 5-120 characters and use normal address characters.'),
  body('mobile')
    .trim()
    // Allows Irish/international phone numbers with optional plus sign and spaces.
    .matches(/^\+?[0-9 ]{7,20}$/)
    .withMessage('Mobile must be 7-20 digits and may include spaces or a leading plus sign.'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail(),
  body('eircode')
    .trim()
    // Allows the standard Irish Eircode format, with optional space.
    .matches(/^[A-Za-z0-9]{3}\s?[A-Za-z0-9]{4}$/)
    .withMessage('Eircode must use the format A65 F4E2.'),
  body('applianceType')
    .isIn(applianceTypes)
    .withMessage('Please choose a valid appliance type.'),
  body('brand')
    .trim()
    // Allows brand names with letters, numbers, spaces, dots, apostrophes, ampersands, and hyphens.
    .matches(/^[A-Za-z0-9 .&'\-]{2,50}$/)
    .withMessage('Brand must be 2-50 characters.'),
  body('modelNumber')
    .trim()
    // Allows typical model codes with letters, numbers, spaces, dashes, underscores, slashes, and dots.
    .matches(/^[A-Za-z0-9 ._\/-]{2,50}$/)
    .withMessage('Model number must be 2-50 characters.'),
  ...serialValidation,
  body('purchaseDate').isISO8601().withMessage('Please enter a valid purchase date.'),
  body('warrantyExpirationDate').isISO8601().withMessage('Please enter a valid warranty expiration date.'),
  body('costOfAppliance')
    .isFloat({ min: 0.01, max: 999999.99 })
    .withMessage('Cost must be a positive number.')
];

app.get('/', (req, res) => {
  res.render('home', { title: 'Home' });
});

app.get('/add', (req, res) => {
  res.render('form', {
    title: 'Add Appliance',
    action: '/add',
    mode: 'add',
    applianceTypes,
    form: emptyForm(),
    messages: [],
    errors: []
  });
});

app.post('/add', applianceValidation, async (req, res) => {
  const errors = collectErrors(req);
  const form = { ...emptyForm(), ...req.body };

  if (errors.length) {
    return res.status(400).render('form', {
      title: 'Add Appliance',
      action: '/add',
      mode: 'add',
      applianceTypes,
      form,
      messages: [],
      errors
    });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [existingAppliance] = await connection.execute(
      'SELECT ApplianceID FROM Appliance WHERE SerialNumber = ?',
      [req.body.serialNumber]
    );

    if (existingAppliance.length) {
      await connection.rollback();
      return res.status(409).render('form', {
        title: 'Add Appliance',
        action: '/add',
        mode: 'add',
        applianceTypes,
        form,
        messages: [],
        errors: ['An appliance with this serial number already exists.']
      });
    }

    const [users] = await connection.execute(
      'SELECT UserID FROM `User` WHERE Email = ?',
      [req.body.email]
    );

    let userId = users[0]?.UserID;

    if (!userId) {
      const [userResult] = await connection.execute(
        'INSERT INTO `User` (FirstName, LastName, Address, Mobile, Email, Eircode) VALUES (?, ?, ?, ?, ?, ?)',
        [req.body.firstName, req.body.lastName, req.body.address, req.body.mobile, req.body.email, req.body.eircode]
      );
      userId = userResult.insertId;
    }

    await connection.execute(
      `INSERT INTO Appliance
        (UserID, ApplianceType, Brand, ModelNumber, SerialNumber, PurchaseDate, WarrantyExpirationDate, CostOfAppliance)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        req.body.applianceType,
        req.body.brand,
        req.body.modelNumber,
        req.body.serialNumber,
        req.body.purchaseDate,
        req.body.warrantyExpirationDate,
        req.body.costOfAppliance
      ]
    );

    await connection.commit();
    res.render('form', {
      title: 'Add Appliance',
      action: '/add',
      mode: 'add',
      applianceTypes,
      form: emptyForm(),
      messages: ['New appliance added successfully.'],
      errors: []
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).render('form', {
      title: 'Add Appliance',
      action: '/add',
      mode: 'add',
      applianceTypes,
      form,
      messages: [],
      errors: ['Database error: ' + error.message]
    });
  } finally {
    connection.release();
  }
});

app.get('/search', (req, res) => {
  res.render('search', {
    title: 'Search Appliance',
    appliance: null,
    serialNumber: '',
    messages: [],
    errors: []
  });
});

app.post('/search', serialValidation, async (req, res) => {
  const errors = collectErrors(req);
  const serialNumber = req.body.serialNumber || '';

  if (errors.length) {
    return res.status(400).render('search', {
      title: 'Search Appliance',
      appliance: null,
      serialNumber,
      messages: [],
      errors
    });
  }

  const [rows] = await pool.execute(
    `SELECT a.*, u.*
     FROM Appliance a
     JOIN \`User\` u ON a.UserID = u.UserID
     WHERE a.SerialNumber = ?`,
    [serialNumber]
  );

  res.render('search', {
    title: 'Search Appliance',
    appliance: rows[0] || null,
    serialNumber,
    messages: [],
    errors: rows.length ? [] : ['No matching appliance found!']
  });
});

app.get('/update', (req, res) => {
  res.render('lookup', {
    title: 'Update Appliance',
    action: '/update/find',
    buttonText: 'Find appliance',
    serialNumber: '',
    messages: [],
    errors: []
  });
});

app.post('/update/find', serialValidation, async (req, res) => {
  const errors = collectErrors(req);
  const serialNumber = req.body.serialNumber || '';

  if (errors.length) {
    return res.status(400).render('lookup', {
      title: 'Update Appliance',
      action: '/update/find',
      buttonText: 'Find appliance',
      serialNumber,
      messages: [],
      errors
    });
  }

  const [rows] = await pool.execute(
    `SELECT a.*, u.*
     FROM Appliance a
     JOIN \`User\` u ON a.UserID = u.UserID
     WHERE a.SerialNumber = ?`,
    [serialNumber]
  );

  if (!rows.length) {
    return res.status(404).render('lookup', {
      title: 'Update Appliance',
      action: '/update/find',
      buttonText: 'Find appliance',
      serialNumber,
      messages: [],
      errors: ['No matching appliance found!']
    });
  }

  const row = rows[0];
  res.render('form', {
    title: 'Update Appliance',
    action: '/update',
    mode: 'update',
    applianceTypes,
    form: {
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
      costOfAppliance: row.CostOfAppliance
    },
    messages: [],
    errors: []
  });
});

app.post('/update', applianceValidation, async (req, res) => {
  const errors = collectErrors(req);
  const form = { ...emptyForm(), ...req.body };

  if (errors.length) {
    return res.status(400).render('form', {
      title: 'Update Appliance',
      action: '/update',
      mode: 'update',
      applianceTypes,
      form,
      messages: [],
      errors
    });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      'SELECT ApplianceID, UserID FROM Appliance WHERE SerialNumber = ?',
      [req.body.serialNumber]
    );

    if (!rows.length) {
      await connection.rollback();
      return res.status(404).render('form', {
        title: 'Update Appliance',
        action: '/update',
        mode: 'update',
        applianceTypes,
        form,
        messages: [],
        errors: ['No matching appliance found!']
      });
    }

    const userId = rows[0].UserID;

    await connection.execute(
      'UPDATE `User` SET FirstName = ?, LastName = ?, Address = ?, Mobile = ?, Email = ?, Eircode = ? WHERE UserID = ?',
      [req.body.firstName, req.body.lastName, req.body.address, req.body.mobile, req.body.email, req.body.eircode, userId]
    );

    await connection.execute(
      `UPDATE Appliance
       SET ApplianceType = ?, Brand = ?, ModelNumber = ?, PurchaseDate = ?, WarrantyExpirationDate = ?, CostOfAppliance = ?
       WHERE SerialNumber = ?`,
      [
        req.body.applianceType,
        req.body.brand,
        req.body.modelNumber,
        req.body.purchaseDate,
        req.body.warrantyExpirationDate,
        req.body.costOfAppliance,
        req.body.serialNumber
      ]
    );

    await connection.commit();
    res.render('form', {
      title: 'Update Appliance',
      action: '/update',
      mode: 'update',
      applianceTypes,
      form,
      messages: ['Appliance has been updated.'],
      errors: []
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).render('form', {
      title: 'Update Appliance',
      action: '/update',
      mode: 'update',
      applianceTypes,
      form,
      messages: [],
      errors: ['Database error: ' + error.message]
    });
  } finally {
    connection.release();
  }
});

app.get('/delete', (req, res) => {
  res.render('delete', {
    title: 'Delete Appliance',
    appliance: null,
    serialNumber: '',
    messages: [],
    errors: []
  });
});

app.post('/delete/find', serialValidation, async (req, res) => {
  const errors = collectErrors(req);
  const serialNumber = req.body.serialNumber || '';

  if (errors.length) {
    return res.status(400).render('delete', {
      title: 'Delete Appliance',
      appliance: null,
      serialNumber,
      messages: [],
      errors
    });
  }

  const [rows] = await pool.execute(
    `SELECT a.*, u.*
     FROM Appliance a
     JOIN \`User\` u ON a.UserID = u.UserID
     WHERE a.SerialNumber = ?`,
    [serialNumber]
  );

  res.render('delete', {
    title: 'Delete Appliance',
    appliance: rows[0] || null,
    serialNumber,
    messages: [],
    errors: rows.length ? [] : ['No matching appliance found!']
  });
});

app.post('/delete/confirm', serialValidation, async (req, res) => {
  const errors = collectErrors(req);
  const serialNumber = req.body.serialNumber || '';

  if (errors.length) {
    return res.status(400).render('delete', {
      title: 'Delete Appliance',
      appliance: null,
      serialNumber,
      messages: [],
      errors
    });
  }

  const [result] = await pool.execute('DELETE FROM Appliance WHERE SerialNumber = ?', [serialNumber]);

  res.render('delete', {
    title: 'Delete Appliance',
    appliance: null,
    serialNumber: '',
    messages: result.affectedRows ? ['Appliance Deleted.'] : [],
    errors: result.affectedRows ? [] : ['No matching appliance found!']
  });
});

app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page Not Found',
    message: 'That page could not be found.'
  });
});

app.use((error, req, res, next) => {
  res.status(500).render('error', {
    title: 'Server Error',
    message: error.message
  });
});

app.listen(port, host, () => {
  console.log(`Household appliance app running at http://${host}:${port}`);
});
