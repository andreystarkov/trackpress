import { desktop } from '../api'
import { en, ru } from './constants'

export const t = desktop.language === 'ru' ? ru : en
