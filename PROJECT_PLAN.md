# SWD Assignment 2 Project Plan

## Project Goal

Enhance the Assignment 1 Household Appliance Inventory system so it uses a MySQL database instead of JSON storage.

The app must manage users and their appliances with a one-to-many relationship:

- One user can register many appliances.
- Each appliance belongs to one user through `UserID`.

## Required Database Tables

### User

- `UserID` primary key
- `FirstName`
- `LastName`
- `Address`
- `Mobile`
- `Email`
- `Eircode`

### Appliance

- `ApplianceID` primary key
- `UserID` foreign key linked to `User.UserID`
- `ApplianceType`
- `Brand`
- `ModelNumber`
- `SerialNumber`
- `PurchaseDate`
- `WarrantyExpirationDate`
- `CostOfAppliance`

## Required Pages / Endpoints

### Home

Must welcome the user and provide clear navigation options:

- Add appliance
- Search appliance
- Update appliance
- Delete appliance

### Add

Must collect user details and appliance details.

Expected behaviour:

- Add a new appliance to the database.
- Add user details if the user does not already exist.
- Link the appliance record to the user.
- Show a success message such as `New appliance added successfully.`
- Show an error message if the appliance already exists.
- Provide a link back to the homepage.

### Search

Must allow searching for an appliance by serial number.

Expected behaviour:

- Prompt for serial number.
- Display appliance and linked user details when found.
- Display `No matching appliance found!` when no record exists.
- Provide a link back to the homepage.

### Update

Must allow updating appliance details and user information, except unique IDs.

Expected behaviour:

- Prompt for the appliance serial number.
- Load existing appliance and user data.
- Let the user update editable fields.
- Show a message such as `Appliance has been updated.`
- Provide a link back to the homepage.

### Delete

Must delete appliance records by serial number.

Expected behaviour:

- Prompt for the appliance serial number.
- Show appliance details before deletion.
- Ask for confirmation.
- Delete the appliance after confirmation.
- Show a message such as `Appliance Deleted.`
- Provide a link back to the homepage.

## Validation And Security Requirements

- Use HTML input types where appropriate:
  - dropdowns for predefined options
  - date pickers for dates
  - number input for appliance cost
  - email input for email
  - tel input for mobile
- Apply server-side validation to all fields.
- Apply appropriate regex checks to all fields.
- Add comments explaining what each regex is intended to allow.
- Use prepared SQL statements to prevent SQL injection.
- Sanitize output before displaying user-entered data to help prevent XSS.
- Use a `.env` file for database credentials and sensitive configuration.

## Styling And Usability

- Use CSS or Bootstrap.
- Keep layout clear and easy to navigate.
- Use meaningful labels.
- Make forms easy to complete.
- Show clear success and error messages.

## Submission Checklist

- App folder
- MySQL dump file
- Screenshots in a single PDF named `studentname_SWD_A2.pdf`
- GitHub repository name included in the PDF
- Video presentation link or uploaded MP4/MOV
- Zip named using the required convention: `studentname_studentnumber_A2`

## Video Checklist

The video must be no more than 5 minutes and should explain:

- How the code works overall
- How server-side form validation was implemented
- How XSS attacks are prevented
- Why the chosen sanitization method was used

## Marking Breakdown

- Usability and CSS: 10
- Database: 10
- CRUD functionality: 30
- Security and validation: 20
- Coding style: 10
- User demonstration: 10
- Documentation: 10

## Safe Next Step

Bring in the Assignment 1 app code, or create your own first pass. Then use this workspace to review, debug, refactor, validate, and test it against the checklist.
