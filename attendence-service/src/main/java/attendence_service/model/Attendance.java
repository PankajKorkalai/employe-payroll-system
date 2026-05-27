package attendence_service.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "attendance")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Attendance {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String employeeId;

    @Column(nullable = false)
    private String month; // e.g. "2026-05"

    @Column(nullable = false)
    private Integer totalDays;

    @Column(nullable = false)
    private Integer daysPresent;

    @Column(nullable = false)
    private Integer daysAbsent;
}
