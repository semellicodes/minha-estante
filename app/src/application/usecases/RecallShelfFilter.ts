import { ShelfFilter } from '../../domain/entities/ShelfFilter';
import { PreferencesRepository } from '../../domain/repositories/PreferencesRepository';

export class RecallShelfFilter {
  constructor(private readonly preferences: PreferencesRepository) {}

  execute(): Promise<ShelfFilter> {
    return this.preferences.loadShelfFilter();
  }
}
