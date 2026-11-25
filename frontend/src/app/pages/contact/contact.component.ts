import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ReactiveFormsModule, Validators, NonNullableFormBuilder } from '@angular/forms';
import { finalize } from 'rxjs';
import { SiteHeaderComponent } from '../../layout/site-header/site-header.component';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, SiteHeaderComponent],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ContactComponent {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly http = inject(HttpClient);
  protected readonly envoiEnCours = signal(false);
  protected readonly statutEnvoi = signal<'succes' | 'erreur' | null>(null);

  protected readonly formulaire = this.formBuilder.group({
    nom: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    telephone: ['', [Validators.maxLength(40)]],
    entreprise: ['', [Validators.maxLength(160)]],
    sujet: ['', [Validators.required, Validators.maxLength(180)]],
    message: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(3000)]],
    siteWeb: ['']
  });

  protected envoyer(): void {
    this.statutEnvoi.set(null);
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }

    const valeurs = this.formulaire.getRawValue();
    this.envoiEnCours.set(true);
    this.http.post<{ message: string }>('/api/contact', valeurs).pipe(
      finalize(() => this.envoiEnCours.set(false))
    ).subscribe({
      next: () => {
        this.statutEnvoi.set('succes');
        this.formulaire.reset();
      },
      error: () => this.statutEnvoi.set('erreur')
    });
  }

  protected estInvalide(champ: keyof typeof this.formulaire.controls): boolean {
    const controle = this.formulaire.controls[champ];
    return controle.invalid && (controle.touched || controle.dirty);
  }
}
