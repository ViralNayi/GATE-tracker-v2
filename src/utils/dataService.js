/**
 * Data Resilience Layer — Export / Import / Versioning
 *
 * Provides one-click JSON backup and validated restore of all
 * GATE Tracker localStorage data.  Every export is stamped with
 * a DATA_VERSION so future schema migrations can be handled
 * automatically on import.
 */

const DATA_VERSION = 1;

const STORAGE_KEYS = [
  'gate-subjects',
  'gate-exam-date',
  'gate-daily-logs',
  'gate-error-logs',
  'gate-mock-tests',
  'gate-daily-goals',
  'gate-revisions-done',
];

/**
 * Export every GATE Tracker key from localStorage into a single
 * timestamped JSON file and trigger a browser download.
 */
export function exportAllData() {
  const data = {
    version: DATA_VERSION,
    exportedAt: new Date().toISOString(),
  };

  STORAGE_KEYS.forEach((key) => {
    try {
      const raw = localStorage.getItem(key);
      data[key] = raw ? JSON.parse(raw) : null;
    } catch {
      data[key] = null;
    }
  });

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gate-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Read a backup JSON file, validate its structure, and write its
 * contents into localStorage.  Returns a summary on success.
 *
 * @param {File} file  — a .json File from an <input type="file">
 * @returns {Promise<{ keysRestored: number, exportedAt: string }>}
 */
export function importData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);

        // ── Validate structure ──────────────────────────────────
        if (!data.version || typeof data.version !== 'number') {
          return reject(
            new Error('Invalid backup file: missing version field.')
          );
        }

        if (data.version > DATA_VERSION) {
          return reject(
            new Error(
              `Backup version ${data.version} is newer than app version ${DATA_VERSION}. Please update the app.`
            )
          );
        }

        // Future: run migrations here if data.version < DATA_VERSION

        const presentKeys = STORAGE_KEYS.filter(
          (key) => data[key] !== undefined
        );

        if (presentKeys.length === 0) {
          return reject(
            new Error('Backup file contains no recognized data.')
          );
        }

        // ── Write to localStorage ──────────────────────────────
        presentKeys.forEach((key) => {
          localStorage.setItem(key, JSON.stringify(data[key]));
        });

        resolve({
          keysRestored: presentKeys.length,
          exportedAt: data.exportedAt,
        });
      } catch (err) {
        reject(
          new Error(
            'Failed to parse backup file. Ensure it is valid JSON.'
          )
        );
      }
    };

    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsText(file);
  });
}
