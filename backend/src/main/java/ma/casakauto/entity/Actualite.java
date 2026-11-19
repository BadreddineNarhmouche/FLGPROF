package ma.casakauto.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.LocalDate;

/** Article d'actualité publié sur le site public. */
@Entity
@Table(name = "actualite")
public class Actualite extends BaseEntity {
    @Column(nullable = false, length = 255)
    private String titre;
    @Column(nullable = false, unique = true, length = 255)
    private String slug;
    @Column(nullable = false, columnDefinition = "text")
    private String resume;
    @Column(nullable = false, columnDefinition = "text")
    private String contenu;
    @Column(length = 500)
    private String image;
    @Column(name = "date_publication", nullable = false)
    private LocalDate datePublication;
    public String getTitre() { return titre; }
    public String getSlug() { return slug; }
    public String getResume() { return resume; }
    public String getContenu() { return contenu; }
    public String getImage() { return image; }
    public LocalDate getDatePublication() { return datePublication; }
}
