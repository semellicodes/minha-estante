export interface BiometricGate {
  isAvailable(): Promise<boolean>;
  enroll(): Promise<boolean>;
  confirm(): Promise<boolean>;
  forget(): Promise<void>;
}
