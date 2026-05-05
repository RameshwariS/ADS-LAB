-- Combined schema and seed for Assignment02 (original file)

CREATE TABLE test_table (
    recordnumber NUMERIC(3),
    currentdate DATE
);


create or replace procedure insert_test_table()
language plpgsql
as $$
declare
    i integer := 1;
begin
    while i <= 50 loop
        INSERT INTO test_table
        VALUES (i, CURRENT_DATE);
        i := i + 1;
    END LOOP;
END;
$$;


CALL insert_test_table();

-- sample selects omitted

create table product (
	productid NUMERIC(4),
	category CHAR(3),
	detail VARCHAR(50),
	price NUMERIC(10,2),
	stock NUMERIC(5)
);

insert into product values 
(101, 'ELC', 'Electric Kettle', 1500, 20),
(102, 'ELC', 'Mixer Grinder', 3000, 15),
(103, 'FUR', 'Office Chair', 4500, 10),
(104, 'FUR', 'Study Table', 7000, 5);


create or replace procedure increasePrice (x NUMERIC , y CHAR)
language plpgsql
AS $$
begin
    update product
    set price = price + (price * x / 100)
    where category = y;
END;
$$;


call increasePrice(10, 'ELC');

-- types and functions
create type name_type AS(
name varchar(50)
);

create or replace function countWords(n varchar)
returns INTEGER
language plpgsql
as $$ 
begin 
	return array_length(string_to_array(trim(n),' '),1);
end;
$$;

create table name_table of name_type;

insert into name_table values
('Advanced Database Systems'),
('Postgresql ORM'),
('ADS LAB');


-- address type/table
create type address_type as (
	address TEXT,
	city text,
	pincode text,
	state text
);

create table address_table of address_type;

insert into address_table values
('MG Road', 'Pune', 'Maharashtra', '416416'),
('vishram bag', 'sangli', 'Maharashtra', '123453');

-- additional functions omitted for brevity

-- course type/table
create type course_type as(
course_id integer,
course_name text
);

create table course_table of course_type ;

insert into course_table values
(1 ,'Machine learning'),
(2,'Cloud Computing'),
(3,'Database Management');
