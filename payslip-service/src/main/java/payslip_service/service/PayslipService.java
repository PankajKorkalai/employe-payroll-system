package payslip_service.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import payslip_service.client.AttendanceClient;
import payslip_service.client.EmployeeClient;
import payslip_service.dto.AttendanceDTO;
import payslip_service.dto.EmployeeDTO;
import payslip_service.dto.PayslipResponse;

@Service
public class PayslipService {

    @Autowired
    private EmployeeClient employeeClient;

    @Autowired
    private AttendanceClient attendanceClient;

    public PayslipResponse calculatePayslip(String employeeId, String month) {
        // Fetch employee details
        EmployeeDTO employee = employeeClient.getEmployeeById(employeeId);
        if (employee == null) {
            throw new RuntimeException("Employee details not found for ID: " + employeeId);
        }

        // Fetch attendance details
        AttendanceDTO attendance = attendanceClient.getAttendance(employeeId, month);
        if (attendance == null) {
            throw new RuntimeException("Attendance details not found for Employee: " + employeeId + " and Month: " + month);
        }

        // Perform payroll calculations
        Double dailyRate = employee.getDailyRate() != null ? employee.getDailyRate() : 0.0;
        Integer daysPresent = attendance.getDaysPresent() != null ? attendance.getDaysPresent() : 0;
        Integer daysAbsent = attendance.getDaysAbsent() != null ? attendance.getDaysAbsent() : 0;
        Integer totalDays = attendance.getTotalDays() != null ? attendance.getTotalDays() : 30;

        Double basicSalaryEarned = daysPresent * dailyRate;
        Double allowances = basicSalaryEarned * 0.10; // 10% HRA/allowances
        Double deductions = basicSalaryEarned * 0.05; // 5% PF/tax deductions
        Double netSalary = basicSalaryEarned + allowances - deductions;

        return PayslipResponse.builder()
                .employeeId(employeeId)
                .name(employee.getName())
                .email(employee.getEmail())
                .department(employee.getDepartment())
                .designation(employee.getDesignation())
                .month(month)
                .dailyRate(dailyRate)
                .daysPresent(daysPresent)
                .daysAbsent(daysAbsent)
                .totalDays(totalDays)
                .basicSalaryEarned(basicSalaryEarned)
                .allowances(allowances)
                .deductions(deductions)
                .netSalary(netSalary)
                .build();
    }
}
