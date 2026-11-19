import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ContactComponent } from './contact.component';
import { routes } from '../../app.routes';

describe('ContactComponent', () => {
  it('refuse un formulaire incomplet', async () => {
    await TestBed.configureTestingModule({ imports: [ContactComponent], providers: [provideRouter(routes)] }).compileComponents();
    const fixture = TestBed.createComponent(ContactComponent);
    fixture.detectChanges();
    const formulaire = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    formulaire.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Indiquez votre nom.');
  });
});
