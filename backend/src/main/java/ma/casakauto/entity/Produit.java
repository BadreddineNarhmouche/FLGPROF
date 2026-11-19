package ma.casakauto.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** Référence FLG PRO FILTER publiée dans le catalogue. */
@Entity
@Table(name = "produit")
public class Produit extends BaseEntity {

    @Column(name = "reference_casak", nullable = false, unique = true, length = 80)
    private String referenceCasak;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "famille_id", nullable = false)
    private Famille famille;
    @Column(nullable = false, length = 255)
    private String designation;
    @Column(length = 500)
    private String dimensions;
    @Column(columnDefinition = "text")
    private String description;
    /** Objet JSON stocké en jsonb : exemple {"diametre_mm":"120"}. */
    @Column(nullable = false, columnDefinition = "jsonb")
    private String caracteristiques = "{}";
    /** Tableau JSON des chemins d'images, vide tant que les visuels ne sont pas fournis. */
    @Column(nullable = false, columnDefinition = "jsonb")
    private String images = "[]";
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Segment segment;
    @Column(nullable = false)
    private boolean actif = true;

    public String getReferenceCasak() { return referenceCasak; }
    public Famille getFamille() { return famille; }
    public String getDesignation() { return designation; }
    public String getDimensions() { return dimensions; }
    public String getDescription() { return description; }
    public String getCaracteristiques() { return caracteristiques; }
    public String getImages() { return images; }
    public Segment getSegment() { return segment; }
    public boolean isActif() { return actif; }
}
