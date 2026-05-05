-- Data Warehouse Schema for Assignment06 (Star Schema)

CREATE TABLE dim_city(
	city_id INT PRIMARY KEY,
	city_name VARCHAR(20),
	state VARCHAR(20),
	Hq_addr VARCHAR(100)
);

CREATE TABLE dim_customer(
	customer_id INT PRIMARY KEY,
	customer_name VARCHAR(20),
	customer_type VARCHAR(20),
	city_id INT,
	first_order_date DATE
);

CREATE TABLE dim_store (
	store_id INT PRIMARY KEY,
	city_id INT,
	phone VARCHAR(15)
);

CREATE TABLE dim_item (
	item_id INT PRIMARY KEY,
	description VARCHAR(100),
	size VARCHAR(20),
	weight NUMERIC,
	unit_price NUMERIC
);

CREATE TABLE dim_date(
	date_id SERIAL PRIMARY KEY,
	full_date DATE,
	day INT,
	month INT,
	quarter INT,
	year INT
);

CREATE TABLE fact_order(
	order_no INT,
	customer_id INT,
	store_id INT,
	item_id INT,
	date_id INT,
	quantity_ordered INT,
	ordered_price NUMERIC,
	FOREIGN KEY (customer_id) REFERENCES dim_customer(customer_id),
	FOREIGN KEY (store_id) REFERENCES dim_store(store_id),
	FOREIGN KEY (item_id) REFERENCES dim_item(item_id),
	FOREIGN KEY (date_id) REFERENCES dim_date(date_id)
);
