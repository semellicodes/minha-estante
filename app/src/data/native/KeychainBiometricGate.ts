import * as Keychain from 'react-native-keychain';
import { BiometricGate } from '../../domain/services/BiometricGate';

const SERVICE = 'app.minhaestante.lock';
const ACCOUNT = 'biometric-lock';
const SECRET = 'unlocked';

// O segredo guardado nao vale nada por si: o valor e exigir a digital para le-lo.
export class KeychainBiometricGate implements BiometricGate {
  async isAvailable(): Promise<boolean> {
    return (await Keychain.getSupportedBiometryType()) !== null;
  }

  async enroll(): Promise<boolean> {
    try {
      const saved = await Keychain.setGenericPassword(ACCOUNT, SECRET, {
        service: SERVICE,
        accessControl: Keychain.ACCESS_CONTROL.BIOMETRY_ANY,
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
      return saved !== false;
    } catch {
      return false;
    }
  }

  async confirm(): Promise<boolean> {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: SERVICE,
        authenticationPrompt: { title: 'Desbloqueie a Minha Estante' },
      });
      return credentials !== false && credentials.password === SECRET;
    } catch {
      return false;
    }
  }

  async forget(): Promise<void> {
    await Keychain.resetGenericPassword({ service: SERVICE });
  }
}
