import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { QuiSommesNousComponent } from './qui-sommes-nous.component';
import { routes } from '../../app.routes';

describe('QuiSommesNousComponent', () => {
  it('présente CASAK AUTO et sa vision 2027', async () => {
    await TestBed.configureTestingModule({ imports: [QuiSommesNousComponent], providers: [provideRouter(routes)] }).compileComponents();
    const fixture = TestBed.createComponent(QuiSommesNousComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('VISION 2027');
  });
});
