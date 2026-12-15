import { launchImageLibrary } from 'react-native-image-picker';
import { AppError } from '../../domain/errors/AppError';
import { CoverPicker } from '../../domain/services/CoverPicker';

// A imagem escolhida fica no proprio aparelho: o caminho nao sobrevive a
// reinstalar o app nem aparece em outro celular. E o preco de nao arrastar
// armazenamento de arquivo para o projeto.
export class LibraryCoverPicker implements CoverPicker {
  async pick(): Promise<string | null> {
    const result = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1 });
    if (result.didCancel) {
      return null;
    }
    if (result.errorCode) {
      throw new AppError('Não foi possível abrir a galeria.');
    }
    return result.assets?.[0]?.uri ?? null;
  }
}
