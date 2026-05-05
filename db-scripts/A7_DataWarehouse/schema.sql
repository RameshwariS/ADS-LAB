-- Data Warehouse Schema for Assignment07 (Star Schema - Sales Analysis)

CREATE TABLE dimproduct (
	productkey SERIAL PRIMARY KEY,
	productaltkey VARCHAR(50),
	productname VARCHAR(100),
	productcost NUMERIC(10,2)
);

CREATE TABLE dimcustomer (
	customerid SERIAL PRIMARY KEY,
	customeraltid VARCHAR(50),
	customername VARCHAR(100),
	gender VARCHAR(10)
);

CREATE TABLE dimstores (
	storeid SERIAL PRIMARY KEY,
	storealtid VARCHAR(50),
	storename VARCHAR(100),
	storelocation VARCHAR(100),
	city VARCHAR(100),
	state VARCHAR(100),
	country VARCHAR(100)
);

CREATE TABLE dimdate (
	datekey SERIAL PRIMARY KEY,
	date DATE,
	dayofmonth INT,
	dayname VARCHAR(20),
	month INT,
	monthname VARCHAR(20),
	quarter INT,
	year INT,
	isweekday BOOLEAN,
	isholiday BOOLEAN
);

CREATE TABLE dimtime (
	timekey SERIAL PRIMARY KEY,
	timealtkey VARCHAR(50),
	hour30 INT,
	minutenumber INT,
	secondnumber INT,
	daytimebucket VARCHAR(20)
);

CREATE TABLE dimsalesperson (
	salespersonid SERIAL PRIMARY KEY,
	salespersonaltid VARCHAR(50),
	salespersonname VARCHAR(100),
	storeid INT REFERENCES dimstores(storeid),
	city VARCHAR(100),
	state VARCHAR(100),
	country VARCHAR(100)
);

CREATE TABLE factproductsales (
	transactionid SERIAL PRIMARY KEY,
	salesinvoicenumber VARCHAR(50),
	salesdatekey INT REFERENCES dimdate(datekey),
	salestimekey INT REFERENCES dimtime(timekey),
	storeid INT REFERENCES dimstores(storeid),
	customerid INT REFERENCES dimcustomer(customerid),
	productid INT REFERENCES dimproduct(productkey),
	salespersonid INT REFERENCES dimsalesperson(salespersonid),
	quantity INT,
	totalamount NUMERIC(10,2)
);
