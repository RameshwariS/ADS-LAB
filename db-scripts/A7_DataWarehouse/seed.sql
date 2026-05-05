-- Seed Data for Assignment07 Data Warehouse

INSERT INTO dimstores (storealtid, storename, storelocation, city, state, country) VALUES
('s1', 'xmart mumbai', 'mall road', 'mumbai', 'maharashtra', 'india'),
('s2', 'xmart pune', 'mg road', 'pune', 'maharashtra', 'india');

INSERT INTO dimproduct (productaltkey, productname, productcost) VALUES
('p1', 'laptop', 50000),
('p2', 'mobile', 20000),
('p3', 'shoes', 3000);

INSERT INTO dimcustomer (customeraltid, customername, gender) VALUES
('c1', 'amit', 'male'),
('c2', 'sneha', 'female'),
('c3', 'raj', 'male');

INSERT INTO dimdate (date, dayofmonth, dayname, month, monthname, quarter, year, isweekday, isholiday) VALUES
('2026-02-22', 22, 'sunday', 2, 'february', 1, 2026, false, false),
('2026-02-23', 23, 'monday', 2, 'february', 1, 2026, true, false);

INSERT INTO dimtime (timealtkey, hour30, minutenumber, secondnumber, daytimebucket) VALUES
('t1', 10, 30, 0, 'morning'),
('t2', 15, 45, 0, 'afternoon');

INSERT INTO dimsalesperson (salespersonaltid, salespersonname, storeid, city, state, country) VALUES
('sp1', 'rohit', 1, 'mumbai', 'maharashtra', 'india'),
('sp2', 'neha', 2, 'pune', 'maharashtra', 'india');

INSERT INTO factproductsales
(salesinvoicenumber, salesdatekey, salestimekey, storeid, customerid, productid, salespersonid, quantity, totalamount)
VALUES
('inv001', 1, 1, 1, 1, 1, 1, 1, 55000),
('inv002', 2, 2, 2, 2, 2, 2, 2, 45000),
('inv003', 1, 2, 1, 3, 3, 1, 3, 9000);
