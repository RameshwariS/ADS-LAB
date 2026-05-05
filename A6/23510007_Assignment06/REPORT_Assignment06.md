# Assignment 6 - Advanced Database System Lab (7CS371)
## Title
Design and implementation of a Data Warehouse for a Customer Order Processing System using PostgreSQL.

## Student
Roll No: 23510007  
Class: TY B.Tech. (CSE) - II (2025-26)

## 1) Introduction - Objective and Scope
### Objective
To design and implement an enterprise data warehouse that integrates customer, store, inventory, and order data from operational systems and supports OLAP analytics for decision making.

### Scope
- Integrate data from two operational areas (Headquarter DB and Sales DB).
- Build a star schema in PostgreSQL.
- Load data through ETL into dimensions and facts.
- Execute user-driven analytics using roll-up, drill-down, slice, and dice.
- Answer all 9 business queries specified in the assignment.
- Verify warehouse outputs against source relational tables.

## 2) Business Requirement - Application Specification
The enterprise has multiple stores across cities/states with city-wise headquarters. Customers belong to one city and are of three categories:
- Walk-in
- Mail-order
- Dual (both)

Business needs:
- City-wise and store-wise stock visibility for items.
- Ability to identify fulfillable orders by store.
- Mapping customer demand to available stock and city/state geography.
- Analytical reports across item, customer, city, and time dimensions.
- Validation of warehouse facts with OLTP source data.

## 3) Functional Specification - Input and Output
### Inputs
Source relational tables (OLTP):
- `oltp.customers`, `oltp.walk_in_customers`, `oltp.mail_order_customers`
- `oltp.headquarters`, `oltp.stores`
- `oltp.items`, `oltp.stored_items`
- `oltp.orders`, `oltp.ordered_items`

### Outputs
- Star-schema dimensions and facts in schema `dw`.
- 9 required business query outputs.
- OLAP reports:
  - Roll-up (hierarchical aggregation)
  - Drill-down (detailed level)
  - Slice (single dimension filter)
  - Dice (multi-dimensional filter)
- Verification reports comparing OLTP and DW totals.

## 4) Data Warehousing Design - Methodology and Star Schema
### Stepwise methodology
1. Requirement analysis and query identification.
2. Source schema study and data element mapping.
3. Grain definition:
- `fact_order_item`: one row per ordered item per order.
- `fact_store_inventory`: one row per store-item inventory snapshot date.
4. Dimension design:
- `dim_date`
- `dim_city`
- `dim_store`
- `dim_item`
- `dim_customer`
5. Fact design and measures:
- `quantity_ordered`, `ordered_price`, `sales_amount`
- `quantity_held`
6. ETL design:
- Load date/city/store/item/customer dimensions.
- Derive `customer_type` as WALK_IN / MAIL_ORDER / DUAL / UNKNOWN.
- Load inventory snapshot.
- Allocate ordered item to preferred city store with sufficient stock (else best available store).
7. Validation using cross-check SQL.

### Star schema
Central facts:
- `dw.fact_order_item`
- `dw.fact_store_inventory`

Connected dimensions:
- `dw.dim_date`
- `dw.dim_customer`
- `dw.dim_item`
- `dw.dim_store`
- `dw.dim_city`

## 5) Data Cube Implementation - Automation and Loading
Implemented scripts:
- `sql/01_oltp_schema_and_data.sql`: operational schema + sample data
- `sql/02_dw_schema.sql`: star schema
- `sql/03_etl_load_dw.sql`: ETL loads
- `sql/04_business_and_olap_queries.sql`: 9 business queries + OLAP queries
- `sql/05_data_verification.sql`: verification checks
- `sql/00_run_all.sql`: sequential execution

Execution command (from `sql` folder):
```sql
\i 00_run_all.sql
```

Cube-style analytics are implemented using SQL aggregation with `GROUP BY ROLLUP`, plus slice/dice filtering on dimensions (time/city/item/customer type).

## 6) Observations
### a) Online analytical processing reports
- Roll-up report generates totals from detailed level to higher levels (item -> city -> state -> month/year).
- Drill-down provides day-wise item sales for selected city.
- Slice report isolates one segment (MAIL_ORDER customers).
- Dice report filters by date range, selected cities, and selected items.

### b) Data verification
Verification queries confirm:
- Counts for customers, stores, and items are consistent between OLTP and DW dimensions.
- Total ordered quantity and total sales amount in facts match OLTP computed values.
- Inventory totals by item match between `oltp.stored_items` and `dw.fact_store_inventory`.

## 7) Conclusion
The PostgreSQL data warehouse successfully integrates operational data into a star schema and supports business intelligence features required by the assignment. The implemented OLAP queries satisfy roll-up, drill-down, slice, and dice requirements, and verification queries demonstrate consistency between warehouse outputs and source data.
