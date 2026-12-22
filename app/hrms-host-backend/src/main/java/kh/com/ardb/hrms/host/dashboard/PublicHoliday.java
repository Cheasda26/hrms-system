package kh.com.ardb.hrms.host.dashboard;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "public_holidays")
public class PublicHoliday {

    @Id
    @Column(name = "id", length = 50, nullable = false)
    private String id;

    @Column(name = "name_en", length = 200, nullable = false)
    private String nameEn;

    @Column(name = "name_km", length = 200, nullable = false)
    private String nameKm;

    @Column(name = "date_label_en", length = 150, nullable = false)
    private String dateLabelEn;

    @Column(name = "date_label_km", length = 150, nullable = false)
    private String dateLabelKm;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    protected PublicHoliday() {}

    public String getId() {
        return id;
    }

    public String getNameEn() {
        return nameEn;
    }

    public String getNameKm() {
        return nameKm;
    }

    public String getDateLabelEn() {
        return dateLabelEn;
    }

    public String getDateLabelKm() {
        return dateLabelKm;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }
}
