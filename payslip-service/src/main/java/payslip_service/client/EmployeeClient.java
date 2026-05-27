package payslip_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import payslip_service.dto.EmployeeDTO;

@FeignClient(name = "employee-service")
public interface EmployeeClient {
    
    @GetMapping("/api/employees/{employeeId}")
    EmployeeDTO getEmployeeById(@PathVariable("employeeId") String employeeId);
}
