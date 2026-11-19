package ma.casakauto.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/** Une des familles de filtration commercialisées par CASAK AUTO. */
@Entity
@Table(name = "famille")
public class Famille extends BaseEntity {

    @Column(nullable = false, unique = true, length = 32)
    private String code;
    @Column(name = "nom_fr", nullable = false, length = 120)
    private String nomFr;
    @Column(name = "nom_ar", length = 120)
    private String nomAr;
    @Column(name = "nom_en", length = 120)
    private String nomEn;
    @Column(columnDefinition = "text")
    private String description;
    @Column(length = 80)
    private String icone;

    public String getCode() { return code; }
    public String getNomFr() { return nomFr; }
    public String getNomAr() { return nomAr; }
    public String getNomEn() { return nomEn; }
    public String getDescription() { return description; }
    public String getIcone() { return icone; }
}
