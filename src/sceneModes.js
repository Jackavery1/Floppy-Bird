import { DIFFICULTY } from './config.js';
import { getRival } from './friendChallenge.js';
import { loadTrainingEnabled, loadTrainingTimeScale } from './trainingStorage.js';
import { loadHardcoreEnabled, saveHardcoreEnabled } from './hardcoreStorage.js';
import { loadBestScoreAny } from './highScores.js';
import { isHardcoreUnlocked } from './hardcoreUnlock.js';

export function createSceneModesState() {
    const difficulty = getRival()?.difficulty ?? DIFFICULTY.NORMAL;
    const unlocked = isHardcoreUnlocked({ bestScoreAny: loadBestScoreAny() });
    let trainingMode = loadTrainingEnabled();
    let hardcoreMode = loadHardcoreEnabled();
    if (!unlocked) {
        hardcoreMode = false;
        saveHardcoreEnabled(false);
    }
    if (trainingMode && hardcoreMode) {
        hardcoreMode = false;
        saveHardcoreEnabled(false);
    }
    const rival = getRival();
    if (rival) {
        // Mêmes conditions que l'ami, pour cette visite : les réglages enregistrés ne changent pas.
        trainingMode = false;
        if (!rival.daily) hardcoreMode = rival.hardcore && unlocked;
    }
    return {
        difficulty,
        trainingMode,
        trainingTimeScale: loadTrainingTimeScale(),
        hardcoreMode,
        playMode: 'classic',
        dailyChallengeMode: false,
        activeSkinId: 'classic',
        dailyGoal: 0,
    };
}
