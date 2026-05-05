create table dim_city(
	city_id int primary key,
	city_name varchar(20),
	state varchar(20),
	Hq_addr varchar(100)
);

create table dim_customer(
	customer_id int primary key,
	customer_name varchar(20),
	 customer_type VARCHAR(20),
    city_id INT,
    first_order_date DATE
);

create table dim_store (
    store_id INT PRIMARY KEY,
    city_id INT,
    phone VARCHAR(15)
);

create table dim_item (
    item_id INT PRIMARY KEY,
    description varchar(100),
    size varchar(20),
    weight numeric,
    unit_price numeric
);

create table dim_date(
	date_id SERIAL PRIMARY KEY,
    full_date DATE,
    day INT,
    month INT,
    quarter INT,
    year INT
);

create table fact_order(
	order_no int,
	customer_id int,
	store_id int,
	item_id int,
	date_id int,
	quantity_ordered int,
	ordered_price numeric,
	foreign key (customer_id) references  dim_customer(customer_id),
	 foreign key  (store_id) references dim_store(store_id),
    foreign key (item_id) references dim_item(item_id),
    foreign key  (date_id) references dim_date(date_id)
);


insert into dim_city values
(1,'Pune','Maharashtra','MG Road HQ'),
(2,'Mumbai','Maharashtra','Bandra HQ'),
(3,'Delhi','Delhi','Connaught HQ');

insert into dim_store values
(101,1,'7875743747'),
(102,2,'9123456780'),
(103,3,'9988776655');

insert into dim_customer values
(1,'Rahul','Walk-in',1,'2024-01-10'),
(2,'Sneha','Mail-order',2,'2024-02-12'),
(3,'Amit','Dual',1,'2024-03-15');

insert into dim_item values
(1,'Laptop','15 inch',2.5,60000),
(2,'Mobile','6 inch',0.3,20000),
(3,'Tablet','10 inch',0.8,30000);

insert into dim_date(full_date,day,month,quarter,year) VALUES
('2025-01-10',10,1,1,2025),
('2025-01-15',15,1,1,2025);

insert into fact_order values
(1001,1,101,1,1,2,120000),
(1002,2,102,2,2,1,20000),
(1003,3,101,3,1,1,30000);

select state, city_name, sum(quantity_ordered)
from fact_order f
join dim_store s ON f.store_id = s.store_id
join dim_city c ON s.city_id = c.city_id
group by ROLLUP(state, city_name); 
--rollup will give us the total for each state and the grand total as well


select city_name, item_id, SUM(quantity_ordered)
from fact_order f
join dim_store s ON f.store_id = s.store_id
join dim_city c ON s.city_id = c.city_id
group BY CUBE(city_name, item_id);
-- cube will give us the total for each city, each item and the grand total as well

SELECT state, city_name, SUM(quantity_ordered)
FROM fact_order f
JOIN dim_store s ON f.store_id = s.store_id
JOIN dim_city c ON s.city_id = c.city_id
GROUP BY state, city_name;

select * from fact_order f
join dim_store s on f.store_id = s.store_id
where s.city_id = 1;

select * from fact_order
where quantity_ordered >1
and store_id in (101,102);

-- 1. find all the stores along with city, state, phone, description, size, weight and unit price that hold a particular item of stock

select s.store_id, c.city_name, c.state, s.phone,
i.description, i.size, i.weight, i.unit_price
from dim_store s
join dim_city c on s.city_id = c.city_id
join fact_order f on s.store_id = f.store_id
join dim_item i on f.item_id = i.item_id
where i.item_id = 1;



-- 2. find all the orders along with customer name and order date that can be fulfilled by a given store

select f.order_no, d.customer_name, dd.full_date as order_date
from fact_order f
join dim_customer d on f.customer_id = d.customer_id
join dim_date dd on f.date_id = dd.date_id
where f.store_id = 101;



-- 3. find all stores along with city name and phone that hold items ordered by given customer

select distinct s.store_id, c.city_name, s.phone
from fact_order f
join dim_store s on f.store_id = s.store_id
join dim_city c on s.city_id = c.city_id
where f.customer_id = 1;



-- 4. find the headquarter address along with city and state of all stores that hold stocks of an item above a particular level

select distinct c.Hq_addr, c.city_name, c.state
from dim_city c
join dim_store s on c.city_id = s.city_id
join fact_order f on s.store_id = f.store_id
where f.quantity_ordered > 1;



-- 5. for each customer order, show the items ordered along with description, store id and city name and the stores that hold the items

select f.order_no, i.description, s.store_id, c.city_name
from fact_order f
join dim_item i on f.item_id = i.item_id
join dim_store s on f.store_id = s.store_id
join dim_city c on s.city_id = c.city_id;



-- 6. find the city and the state in which a given customer lives

select d.customer_name, c.city_name, c.state
from dim_customer d
join dim_city c on d.city_id = c.city_id
where d.customer_id = 1;



-- 7. find the stock level of a particular item in all stores in a particular city

select c.city_name, s.store_id, sum(f.quantity_ordered) as stock_level
from fact_order f
join dim_store s on f.store_id = s.store_id
join dim_city c on s.city_id = c.city_id
where f.item_id = 1
and c.city_id = 1
group by c.city_name, s.store_id;



-- 8. find the items, quantity ordered, customer, store and city of an order

select i.description, f.quantity_ordered,
d.customer_name, s.store_id, c.city_name
from fact_order f
join dim_item i on f.item_id = i.item_id
join dim_customer d on f.customer_id = d.customer_id
join dim_store s on f.store_id = s.store_id
join dim_city c on s.city_id = c.city_id
where f.order_no = 1001;



-- 9. find the walk in customers, mail order customers and dual customers

select customer_name, customer_type
from dim_customer;
