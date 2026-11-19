package ma.casakauto.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** Variante motorisée et millésimée d'un modèle compatible. */
@Entity
@Table(name = "vehicule")
public class Vehicule extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "modele_id", nullable = false)
    private Modele modele;
    @Column(length = 160)
    private String motorisation;
    @Column(name = "annee_debut")
    private Integer anneeDebut;
    @Column(name = "annee_fin")
    private Integer anneeFin;
    @Column(length = 40)
    private String carburant;
    public Modele getModele() { return modele; }
    public String getMotorisation() { return motorisation; }
    public Integer getAnneeDebut() { return anneeDebut; }
    public Integer getAnneeFin() { return anneeFin; }
    public String getCarburant() { return carburant; }
}
