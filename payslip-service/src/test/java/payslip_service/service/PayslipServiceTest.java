package payslip_service.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import payslip_service.client.AttendanceClient;
import payslip_service.client.EmployeeClient;
import payslip_service.dto.AttendanceDTO;
import payslip_service.dto.EmployeeDTO;
import payslip_service.dto.PayslipResponse;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class PayslipServiceTest {

    @Mock
    private EmployeeClient employeeClient;

    @Mock
    private AttendanceClient attendanceClient;

    @InjectMocks
    private PayslipService payslipService;

    @Test
    public void testCalculatePayslip_Success() {
        // Arrange
        String employeeId = "EMP001";
        String month = "2026-05";

        EmployeeDTO mockEmployee = EmployeeDTO.builder()
                .employeeId(employeeId)
                .name("Arthur Pendragon")
                .email("arthur@excalibur.com")
                .department("Engineering")
                .designation("Senior Architect")
                .dailyRate(150.0)
                .build();

        AttendanceDTO mockAttendance = AttendanceDTO.builder()
                .employeeId(employeeId)
                .month(month)
                .totalDays(31)
                .daysPresent(22)
                .daysAbsent(9)
                .build();

        when(employeeClient.getEmployeeById(employeeId)).thenReturn(mockEmployee);
        when(attendanceClient.getAttendance(employeeId, month)).thenReturn(mockAttendance);

        // Act
        PayslipResponse response = payslipService.calculatePayslip(employeeId, month);

        // Assert
        assertNotNull(response);
        assertEquals(employeeId, response.getEmployeeId());
        assertEquals("Arthur Pendragon", response.getName());
        assertEquals("arthur@excalibur.com", response.getEmail());
        assertEquals("Engineering", response.getDepartment());
        assertEquals("Senior Architect", response.getDesignation());
        assertEquals(month, response.getMonth());
        
        assertEquals(150.0, response.getDailyRate());
        assertEquals(22, response.getDaysPresent());
        assertEquals(9, response.getDaysAbsent());
        assertEquals(31, response.getTotalDays());

        // basicSalaryEarned = 22 * 150 = 3300.0
        // allowances = 3300 * 0.10 = 330.0
        // deductions = 3300 * 0.05 = 165.0
        // netSalary = 3300 + 330 - 165 = 3465.0
        assertEquals(3300.0, response.getBasicSalaryEarned());
        assertEquals(330.0, response.getAllowances());
        assertEquals(165.0, response.getDeductions());
        assertEquals(3465.0, response.getNetSalary());

        verify(employeeClient, times(1)).getEmployeeById(employeeId);
        verify(attendanceClient, times(1)).getAttendance(employeeId, month);
    }

    @Test
    public void testCalculatePayslip_EmployeeNotFound() {
        // Arrange
        String employeeId = "EMP999";
        String month = "2026-05";

        when(employeeClient.getEmployeeById(employeeId)).thenReturn(null);

        // Act & Assert
        Exception exception = assertThrows(RuntimeException.class, () -> {
            payslipService.calculatePayslip(employeeId, month);
        });

        assertEquals("Employee details not found for ID: EMP999", exception.getMessage());
        verify(employeeClient, times(1)).getEmployeeById(employeeId);
        verifyNoInteractions(attendanceClient);
    }

    @Test
    public void testCalculatePayslip_AttendanceNotFound() {
        // Arrange
        String employeeId = "EMP001";
        String month = "2026-05";

        EmployeeDTO mockEmployee = EmployeeDTO.builder()
                .employeeId(employeeId)
                .name("Arthur Pendragon")
                .dailyRate(150.0)
                .build();

        when(employeeClient.getEmployeeById(employeeId)).thenReturn(mockEmployee);
        when(attendanceClient.getAttendance(employeeId, month)).thenReturn(null);

        // Act & Assert
        Exception exception = assertThrows(RuntimeException.class, () -> {
            payslipService.calculatePayslip(employeeId, month);
        });

        assertEquals("Attendance details not found for Employee: EMP001 and Month: 2026-05", exception.getMessage());
        verify(employeeClient, times(1)).getEmployeeById(employeeId);
        verify(attendanceClient, times(1)).getAttendance(employeeId, month);
    }
}
