import csv
import json

# CSV Data Generation for Postman Collection Runner
csv_filename = "d:\\ADS Lab\\Assignment4\\performance_test_data.csv"
num_records = 100

with open(csv_filename, mode='w', newline='') as file:
    writer = csv.writer(file)
    writer.writerow(['name', 'email', 'password', 'role'])
    for i in range(1, num_records + 1):
        writer.writerow([f'Perf User {i}', f'perfuser{i}@test.com', 'password123', 'Student'])

print(f"Generated {num_records} records in {csv_filename}")

# JSON Data Generation for Postman Collection Runner
json_filename = "d:\\ADS Lab\\Assignment4\\performance_test_data.json"
json_data = []

for i in range(1, num_records + 1):
    json_data.append({
        "name": f"Perf User {i}",
        "email": f"perfuser{i}@test.com",
        "password": "password123",
        "role": "Student"
    })

with open(json_filename, "w") as file:
    json.dump(json_data, file, indent=2)

print(f"Generated {num_records} records in {json_filename}")
