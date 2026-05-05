-- Seed data for Assignment01

INSERT INTO users (name, email, role) VALUES
('Admin User', 'admin@example.com', 'Admin'),
('Alice Student', 'alice@example.com', 'Student');

INSERT INTO products (name, category, price, stock) VALUES
('Electric Kettle', 'ELC', 1500.00, 20),
('Mixer Grinder', 'ELC', 3000.00, 15);

INSERT INTO notes (title, body) VALUES
('Welcome', 'This is a seeded note for the Assignment01 app.');
