package payslip_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import payslip_service.dto.AttendanceDTO;

@FeignClient(name = "attendence-service")
public interface AttendanceClient {
    
    @GetMapping("/api/attendance/{employeeId}/{month}")
    AttendanceDTO getAttendance(@PathVariable("employeeId") String employeeId, @PathVariable("month") String month);
}
