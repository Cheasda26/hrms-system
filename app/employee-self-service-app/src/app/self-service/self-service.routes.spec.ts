import { SELF_SERVICE_ROUTES } from './self-service.routes';

describe('SELF_SERVICE_ROUTES', () => {
  const children = SELF_SERVICE_ROUTES[0].children ?? [];

  it('should redirect the module root to home', () => {
    const root = children.find((r) => r.path === '');
    expect(root?.redirectTo).toBe('home');
  });

  it('should expose the existing home and dashboard pages', () => {
    const paths = children.map((r) => r.path);
    expect(paths).toContain('home');
    expect(paths).toContain('dashboard');
  });

  // AC-EP-01
  it('AC-EP-01 registers the lazy /self-service/profile route with NgRx and date adapter providers', async () => {
    const profileRoute = children.find((r) => r.path === 'profile');
    expect(profileRoute).toBeDefined();
    expect(profileRoute?.loadComponent).toBeDefined();
    expect(profileRoute?.providers?.length).toBe(3);
    const loaded = await profileRoute!.loadComponent!();
    expect(loaded).toBeDefined();
  });
});
