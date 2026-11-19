import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { QualiteComponent } from './qualite.component';
import { routes } from '../../app.routes';

describe('QualiteComponent', () => {
  it('affiche les engagements qualité', async () => {
    await TestBed.configureTestingModule({
      imports: [QualiteComponent],
      providers: [provideRouter(routes)]
    }).compileComponents();

    const fixture = TestBed.createComponent(QualiteComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('ISO 9001:2015');
  });
});
