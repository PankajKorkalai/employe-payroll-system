# ⚡ QuantumPay // Microservices-Based Employee Payroll Dashboard

QuantumPay is a high-fidelity, orchestrator-based payroll microservices application built with **Spring Boot**, **Spring Cloud Netflix Eureka** (for service discovery), and **Spring Cloud OpenFeign** (for declarative client communication). 

The **Payslip Service** acts as the central orchestration broker, dynamically aggregating employee metadata and monthly attendance tallies from downstream business services, executing salary mathematics, and serving a premium, responsive glassmorphism **Light Theme Web Dashboard**.

---

## 🏗️ Architecture & Interaction Flow

```
                      +---------------------------------------+
                      |       Web UI / HTML5 Dashboard        |
                      |        (Served on Port 8082)          |
                      +-------------------+-------------------+
                                          |
                                          | Orchestrates / Queries
                                          v
                              +-----------------------+
                              |    Payslip Service    | <----------+
                              |     (Port 8082)       |            |
                              +-----+-----------+-----+            |
                                    |           |                  |
                       Feign Client |           | Feign Client     |
                                    v           v                  | Discovers
                        +---------------+   +---------------+      |
                        |   Employee    |   |  Attendance   |      |
                        |    Service    |   |    Service    |      |
                        |  (Port 8081)  |   |  (Port 8083)  |      |
                        +-------+-------+   +-------+-------+      |
                                |                   |              |
                                v                   v              |
                        +---------------+   +---------------+      |
                        |     MySQL     |   |     MySQL     |      |
                        |  employeedb   |   | attendencedb  |      |
                        +---------------+   +---------------+      |
                                |                   |              |
                                +---------+---------+              |
                                          |                        |
                                          v                        |
                              +-----------------------+            |
                              |     Eureka Server     | +----------+
                              |     (Port 8761)       |
                              +-----------------------+
```

---

## ✨ Key Features

*   **Service Discovery**: Dynamic microservice registration and automated lookups managed by `eureka-server` (Port 8761).
*   **Orchestration Engine**: Seamless parallel downstream querying built into `payslip-service` via declarative **OpenFeign** clients.
*   **Separation of Concerns**: Isolated schemas and data domains for Employee metadata (`employeedb` on `:8081`) and monthly logs (`attendencedb` on `:8083`).
*   **Premium Light-Theme Dashboard**: Frosted card structures, modern typography (`Outfit` & `Plus Jakarta Sans`), forms, responsive grid alignments, and dynamic selectors served directly from `http://localhost:8082/`.
*   **Print to PDF**: Built-in stylesheet print media overrides (`@media print`) that transform the layout into a clean, borderless corporate billing pay statement ready for PDF export.
*   **Mockito Unit Testing**: Isolated, mock-based JUnit 5 + Mockito tests validating accounting mathematics, dynamic exceptions, and null-safety mappings.

---

## 🛠️ Technology Stack

*   **Backend**: Java 21, Spring Boot 3.x / 4.x, Spring Cloud (Eureka Server/Client, OpenFeign), Spring Data JPA.
*   **Frontend**: HTML5, CSS3, ES6 Vanilla JavaScript.
*   **Database**: MySQL Server 8.x (backed by Spring Data JPA & Hibernate).
*   **Testing**: JUnit 5, Mockito.

---

## 💾 Database Setup Guide

Execute these queries in your **MySQL Workbench** to initialize the database schemas, tables, and mock data:

### 1. Initialize Schemas
```sql
CREATE DATABASE IF NOT EXISTS employeedb;
CREATE DATABASE IF NOT EXISTS attendencedb;
```

### 2. Set Up Employee Tables & Sample Records
```sql
USE employeedb;

CREATE TABLE IF NOT EXISTS employees (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    department VARCHAR(100),
    designation VARCHAR(100),
    daily_rate DOUBLE NOT NULL
);

INSERT INTO employees (employee_id, name, email, department, designation, daily_rate) VALUES
('EMP001', 'Arthur Pendragon', 'arthur@excalibur.com', 'Engineering', 'Senior Architect', 150.00),
('EMP002', 'Guinevere Leodegrance', 'guinevere@camelot.com', 'Product Management', 'Product Lead', 180.00),
('EMP003', 'Merlin Ambrosius', 'merlin@avalon.com', 'Research & Development', 'Principal Scientist', 250.00);
```

### 3. Set Up Attendance Tables & Sample Records
```sql
USE attendencedb;

CREATE TABLE IF NOT EXISTS attendance (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_id VARCHAR(50) NOT NULL,
    month VARCHAR(7) NOT NULL,
    total_days INT NOT NULL,
    days_present INT NOT NULL,
    days_absent INT NOT NULL
);

INSERT INTO attendance (employee_id, month, total_days, days_present, days_absent) VALUES
('EMP001', '2026-05', 31, 22, 9),
('EMP002', '2026-05', 31, 20, 11),
('EMP003', '2026-05', 31, 25, 6);
```

---

## 🚀 How to Run the Project Locally

### Prerequisites
*   Java JDK 21 installed.
*   Active local MySQL instance running on port `3306`.
*   *(Optional)* If your local MySQL password is not `root`, edit the `spring.datasource.password` lines in:
    *   `/employee-service/src/main/resources/application.properties`
    *   `/attendence-service/src/main/resources/application.properties`

### Running the services
Open 4 separate terminal windows inside the project root and execute the following commands in order:

1.  **Start Eureka Registry (Wait ~10 seconds for it to boot completely)**:
    ```bash
    cd eureka-server
    ./mvnw spring-boot:run
    ```
2.  **Start Employee Service**:
    ```bash
    cd employee-service
    ./mvnw spring-boot:run
    ```
3.  **Start Attendance Service**:
    ```bash
    cd attendence-service
    ./mvnw spring-boot:run
    ```
4.  **Start Payslip Orchestrator (Frontend Hub)**:
    ```bash
    cd payslip-service
    ./mvnw spring-boot:run
    ```

👉 **Access the Dashboard**: Open your browser and navigate to **[http://localhost:8082](http://localhost:8082)**.

---

## 📡 REST API Documentation

### 👥 Employee Service (`:8081`)
*   `GET /api/employees` — Retrieves a list of all registered employee profiles.
*   `GET /api/employees/{employeeId}` — Retrieves detailed metadata for a specific employee.
*   `POST /api/employees` — Registers a new employee profile.

### 📅 Attendance Service (`:8083`)
*   `GET /api/attendance` — Retrieves all attendance registry entries.
*   `GET /api/attendance/{employeeId}/{month}` — Retrieves attendance records for a specific employee and billing cycle.
*   `POST /api/attendance` — Records/Updates attendance parameters.

### 💵 Payslip Service (Orchestrator - `:8082`)
*   `GET /api/payslips/calculate/{employeeId}/{month}` — Triggers service-to-service orchestration to calculate basic earned wages, allowances, PF deductions, and net payouts.

---

## 🧪 Running the Test Suite
To verify the Mockito unit tests, navigate to the `payslip-service` module and run:
```bash
cd payslip-service
./mvnw test
```
All payroll calculation logic, Feign mapper verifications, and exception edge cases will be tested synchronously in isolation.
