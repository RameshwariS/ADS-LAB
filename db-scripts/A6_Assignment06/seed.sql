-- Seed Data for Assignment06 Data Warehouse

INSERT INTO dim_city VALUES
(1,'Pune','Maharashtra','MG Road HQ'),
(2,'Mumbai','Maharashtra','Bandra HQ'),
(3,'Delhi','Delhi','Connaught HQ');

INSERT INTO dim_store VALUES
(101,1,'7875743747'),
(102,2,'9123456780'),
(103,3,'9988776655');

INSERT INTO dim_customer VALUES
(1,'Rahul','Walk-in',1,'2024-01-10'),
(2,'Sneha','Mail-order',2,'2024-02-12'),
(3,'Amit','Dual',1,'2024-03-15');

INSERT INTO dim_item VALUES
(1,'Laptop','15 inch',2.5,60000),
(2,'Mobile','6 inch',0.3,20000),
(3,'Tablet','10 inch',0.8,30000);

INSERT INTO dim_date(full_date,day,month,quarter,year) VALUES
('2025-01-10',10,1,1,2025),
('2025-01-15',15,1,1,2025);

INSERT INTO fact_order VALUES
(1001,1,101,1,1,2,120000),
(1002,2,102,2,2,1,20000),
(1003,3,101,3,1,1,30000);
