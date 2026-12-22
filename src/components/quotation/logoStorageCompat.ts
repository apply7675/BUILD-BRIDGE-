import {
  loadSavedDefaultLogo,
  saveDefaultLogo,
  validateUploadedImageFile,
} from '../../utils/upiPaymentHelpers';

export { loadSavedDefaultLogo, saveDefaultLogo, validateUploadedImageFile };

export function clearSavedDefaultLogoSafe(): void {
  saveDefaultLogo('');
}
