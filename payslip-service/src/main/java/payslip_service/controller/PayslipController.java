package payslip_service.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import payslip_service.dto.PayslipResponse;
import payslip_service.service.PayslipService;

@RestController
@RequestMapping("/api/payslips")
@CrossOrigin(origins = "*")
public class PayslipController {

    @Autowired
    private PayslipService payslipService;

    @GetMapping("/calculate/{employeeId}/{month}")
    public ResponseEntity<?> calculatePayslip(@PathVariable String employeeId, @PathVariable String month) {
        try {
            PayslipResponse response = payslipService.calculatePayslip(employeeId, month);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
