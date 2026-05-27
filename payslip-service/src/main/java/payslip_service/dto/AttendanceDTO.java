package payslip_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttendanceDTO {
    private Long id;
    private String employeeId;
    private String month;
    private Integer totalDays;
    private Integer daysPresent;
    private Integer daysAbsent;
}
