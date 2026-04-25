-- Creates the database used by the household appliance inventory app.
CREATE DATABASE IF NOT EXISTS household_inventory;

-- Selects the household inventory database for the table creation statements below.
USE household_inventory;

-- Stores the owner details for each person who registers appliances.
CREATE TABLE IF NOT EXISTS `User` (
  UserID INT AUTO_INCREMENT PRIMARY KEY,
  FirstName VARCHAR(50) NOT NULL,
  LastName VARCHAR(50) NOT NULL,
  Address VARCHAR(120) NOT NULL,
  Mobile VARCHAR(20) NOT NULL,
  Email VARCHAR(120) NOT NULL UNIQUE,
  Eircode VARCHAR(10) NOT NULL,
  CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Stores appliance records and links each appliance back to its owner.
CREATE TABLE IF NOT EXISTS Appliance (
  ApplianceID INT AUTO_INCREMENT PRIMARY KEY,
  UserID INT NOT NULL,
  ApplianceType VARCHAR(40) NOT NULL,
  Brand VARCHAR(50) NOT NULL,
  ModelNumber VARCHAR(50) NOT NULL,
  SerialNumber VARCHAR(60) NOT NULL UNIQUE,
  PurchaseDate DATE NOT NULL,
  WarrantyExpirationDate DATE NOT NULL,
  CostOfAppliance DECIMAL(10, 2) NOT NULL,
  CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  -- Enforces the one-to-many relationship between users and appliances.
  CONSTRAINT fk_appliance_user
    FOREIGN KEY (UserID)
    REFERENCES `User`(UserID)
    ON DELETE CASCADE
);
