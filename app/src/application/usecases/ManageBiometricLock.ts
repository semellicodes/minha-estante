import { PreferencesRepository } from '../../domain/repositories/PreferencesRepository';
import { BiometricGate } from '../../domain/services/BiometricGate';

export class ManageBiometricLock {
  constructor(
    private readonly preferences: PreferencesRepository,
    private readonly gate: BiometricGate,
  ) {}

  isAvailable(): Promise<boolean> {
    return this.gate.isAvailable();
  }

  isEnabled(): Promise<boolean> {
    return this.preferences.isBiometricLockEnabled();
  }

  async enable(): Promise<boolean> {
    const enrolled = await this.gate.enroll();
    await this.preferences.setBiometricLockEnabled(enrolled);
    return enrolled;
  }

  async disable(): Promise<void> {
    await this.gate.forget();
    await this.preferences.setBiometricLockEnabled(false);
  }

  confirm(): Promise<boolean> {
    return this.gate.confirm();
  }
}
