drop table if exists factproductsales cascade;
drop table if exists dimsalesperson cascade;
drop table if exists dimtime cascade;
drop table if exists dimdate cascade;
drop table if exists dimcustomer cascade;
drop table if exists dimproduct cascade;
drop table if exists dimstores cascade;

create table dimproduct (
    productkey serial primary key,
    productaltkey varchar(50),
    productname varchar(100),
    productcost numeric(10,2)
);

create table dimcustomer (
    customerid serial primary key,
    customeraltid varchar(50),
    customername varchar(100),
    gender varchar(10)
);

create table dimstores (
    storeid serial primary key,
    storealtid varchar(50),
    storename varchar(100),
    storelocation varchar(100),
    city varchar(100),
    state varchar(100),
    country varchar(100)
);

create table dimdate (
    datekey serial primary key,
    date date,
    dayofmonth int,
    dayname varchar(20),
    month int,
    monthname varchar(20),
    quarter int,
    year int,
    isweekday boolean,
    isholiday boolean
);

create table dimtime (
    timekey serial primary key,
    timealtkey varchar(50),
    hour30 int,
    minutenumber int,
    secondnumber int,
    daytimebucket varchar(20)
);

create table dimsalesperson (
    salespersonid serial primary key,
    salespersonaltid varchar(50),
    salespersonname varchar(100),
    storeid int references dimstores(storeid),
    city varchar(100),
    state varchar(100),
    country varchar(100)
);

create table factproductsales (
    transactionid serial primary key,
    salesinvoicenumber varchar(50),
    salesdatekey int references dimdate(datekey),
    salestimekey int references dimtime(timekey),
    storeid int references dimstores(storeid),
    customerid int references dimcustomer(customerid),
    productid int references dimproduct(productkey),
    salespersonid int references dimsalesperson(salespersonid),
    quantity int,
    totalamount numeric(10,2)
);

insert into dimstores (storealtid, storename, storelocation, city, state, country) values
('s1', 'xmart mumbai', 'mall road', 'mumbai', 'maharashtra', 'india'),
('s2', 'xmart pune', 'mg road', 'pune', 'maharashtra', 'india');

insert into dimproduct (productaltkey, productname, productcost) values
('p1', 'laptop', 50000),
('p2', 'mobile', 20000),
('p3', 'shoes', 3000);

insert into dimcustomer (customeraltid, customername, gender) values
('c1', 'amit', 'male'),
('c2', 'sneha', 'female'),
('c3', 'raj', 'male');

insert into dimdate (date, dayofmonth, dayname, month, monthname, quarter, year, isweekday, isholiday) values
('2026-02-22', 22, 'sunday', 2, 'february', 1, 2026, false, false),
('2026-02-23', 23, 'monday', 2, 'february', 1, 2026, true, false);

insert into dimtime (timealtkey, hour30, minutenumber, secondnumber, daytimebucket) values
('t1', 10, 30, 0, 'morning'),
('t2', 15, 45, 0, 'afternoon');

insert into dimsalesperson (salespersonaltid, salespersonname, storeid, city, state, country) values
('sp1', 'rohit', 1, 'mumbai', 'maharashtra', 'india'),
('sp2', 'neha', 2, 'pune', 'maharashtra', 'india');

insert into factproductsales
(salesinvoicenumber, salesdatekey, salestimekey, storeid, customerid, productid, salespersonid, quantity, totalamount)
values
('inv001', 1, 1, 1, 1, 1, 1, 1, 55000),
('inv002', 2, 2, 2, 2, 2, 2, 2, 45000),
('inv003', 1, 2, 1, 3, 3, 1, 3, 9000);

select s.storename, sum(f.totalamount) as totalsales
from factproductsales f
join dimstores s on f.storeid = s.storeid
group by s.storename;

select p.productname, sum(f.totalamount) as totalsales
from factproductsales f
join dimproduct p on f.productid = p.productkey
group by p.productname;

select d.dayname, sum(f.totalamount) as totalsales
from factproductsales f
join dimdate d on f.salesdatekey = d.datekey
group by d.dayname;