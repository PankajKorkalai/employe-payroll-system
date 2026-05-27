package payslip_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PayslipResponse {
    private String employeeId;
    private String name;
    private String email;
    private String department;
    private String designation;
    private String month;
    private Double dailyRate;
    private Integer daysPresent;
    private Integer daysAbsent;
    private Integer totalDays;
    
    private Double basicSalaryEarned;
    private Double allowances;
    private Double deductions;
    private Double netSalary;
}
