import { Injectable } from '@angular/core';

import { StoredAuthSession } from './store/auth.models';

export const AUTH_STORAGE_KEY = 'ardb_hrms_auth_session';

@Injectable({ providedIn: 'root' })
export class AuthStorageService {
  save(session: StoredAuthSession): void {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  }

  load(): StoredAuthSession | null {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<StoredAuthSession> | null;
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        typeof parsed.accessToken !== 'string' ||
        !parsed.accessToken ||
        typeof parsed.expiresAt !== 'number' ||
        !parsed.user ||
        typeof parsed.user.id !== 'string'
      ) {
        this.clear();
        return null;
      }

      if (parsed.expiresAt <= Date.now()) {
        this.clear();
        return null;
      }

      return parsed as StoredAuthSession;
    } catch {
      this.clear();
      return null;
    }
  }

  clear(): void {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}
