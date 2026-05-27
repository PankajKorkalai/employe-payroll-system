package attendence_service.controller;

import attendence_service.model.Attendance;
import attendence_service.repository.AttendanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "*")
public class AttendanceController {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @PostMapping
    public ResponseEntity<Attendance> recordAttendance(@RequestBody Attendance attendance) {
        // Overwrite or create attendance for the same employee & month if already exists
        attendanceRepository.findByEmployeeIdAndMonth(attendance.getEmployeeId(), attendance.getMonth())
                .ifPresent(existing -> attendance.setId(existing.getId()));
        
        Attendance savedAttendance = attendanceRepository.save(attendance);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedAttendance);
    }

    @GetMapping
    public ResponseEntity<List<Attendance>> getAllAttendance() {
        return ResponseEntity.ok(attendanceRepository.findAll());
    }

    @GetMapping("/{employeeId}/{month}")
    public ResponseEntity<Attendance> getAttendance(@PathVariable String employeeId, @PathVariable String month) {
        return attendanceRepository.findByEmployeeIdAndMonth(employeeId, month)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
